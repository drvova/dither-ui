// The text family's motion as numbers, which its stylesheets play: a
// reveal's offset, the shuffle's scatter, the decrypt's glyph columns, the
// count's odometer places and the typing run's letter times. Framework-free:
// every layer's component writes these into its markup.

import { formatFixed } from "./format-number"

/** A reveal's signed offset: numbers are px; strings pass through as CSS
 * lengths with the sign flipped for `reverse` (`"4cqh"` → `"-4cqh"`). */
export function revealOffset(distance: number | string, reverse: boolean): string {
  if (typeof distance === "number") return `${distance * (reverse ? -1 : 1)}px`
  const negative = distance.startsWith("-") !== reverse
  const body = distance.startsWith("-") ? distance.slice(1) : distance
  return negative ? `-${body}` : body
}

/** Deterministic per-character random in 0..1, so the shuffle is stable per
 * render: the letter `i`, one `salt` a quantity (its x, y, turn). */
export function shuffleSeed(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return s - Math.floor(s)
}

/** The glyphs a decrypting letter runs through, unless it is handed its own. */
export const DECRYPT_CHARS = "!<>-_\\/[]{}=+*^?#ABCDEF0123456789"
/** The decrypt's frame, ms: a glyph a frame at 60 a second. */
export const DECRYPT_FRAME = 1000 / 60

/** The glyph at a frame of a slot: a hash, so every run prints the same. */
const glyphAt = (chars: string, frame: number, i: number) =>
  chars[((Math.imul(frame + 1, 2654435761) ^ Math.imul(i + 1, 40503)) >>> 0) % chars.length]

/** A letter's column: "?" (the masked rest), a glyph every frame until it
 * settles, then the letter itself. */
export function glyphColumn(chars: string, letter: string, i: number, frames: number): string {
  const rows = ["?"]
  for (let f = 1; f <= frames; f++) rows.push(glyphAt(chars, f, i) ?? "?")
  rows.push(letter)
  return rows.join("\n")
}

/** The turns a column rolls at most past its own digit: enough to read as
 * counting, few enough to stay a short column. */
const MAX_TURNS = 3

/** One place of the figure: its character, and for a digit the column of
 * 0-9 it rolls on, `rows` long, from row `start` to row `end` (a
 * separator's `rows` is 0: it stands). */
export type CountPlace = { char: string; rows: number; start: number; end: number }

/** The figure `to` as places, each digit's column rolling from where `from`
 * stands at that place, as many turns as the count passes through it
 * (at most `MAX_TURNS`), up or down. */
export function countPlaces(from: number, to: number, decimals: number): CountPlace[] {
  const end = formatFixed(to, decimals)
  const startDigits = formatFixed(from, decimals).replace(/\D/g, "")
  const digits = end.replace(/\D/g, "").length
  const up = to >= from
  let place = 0
  return [...end].map((char): CountPlace => {
    if (!/\d/.test(char)) return { char, rows: 0, start: 0, end: 0 }
    const p = digits - 1 - place // places from the right
    const fromDigit = Number(startDigits[startDigits.length - 1 - p] ?? 0)
    place++
    const span = Math.abs(to - from) * 10 ** decimals
    const turns = Math.min(MAX_TURNS, Math.floor(span / 10 ** (p + 1)))
    const endDigit = Number(char)
    let start = up ? fromDigit : 10 * turns + fromDigit
    let stop = up ? 10 * turns + endDigit : endDigit
    if (up && stop < start) stop += 10
    if (!up && start < stop) start += 10
    return { char, rows: 10 * Math.ceil((Math.max(start, stop) + 1) / 10), start, end: stop }
  })
}

/** The wait before the first letter, ms. */
export const TYPE_LEAD = 300
/** The wait between a line deleted and the next one's first letter, ms. */
export const TYPE_GAP = 220

export type Typing = { texts: string[]; typingSpeed: number; deletingSpeed: number; pause: number; loop: boolean }

/** A letter's time on the page, ms into the run after the lead: shown from
 * `from` until `to`. */
export type TypedLetter = { char: string; from: number; to: number }

/** Every letter of every line with its time on the page, and the run's
 * period: a letter every `typingSpeed`, the line held `pause`, a letter
 * gone every `deletingSpeed` from the end, `TYPE_GAP`, the next line;
 * without a loop the last line stays. */
export function typedLetters(t: Typing): { lines: TypedLetter[][]; period: number } {
  const type = Math.max(1, t.typingSpeed)
  const del = Math.max(1, t.deletingSpeed)
  const pause = Math.max(0, t.pause)
  let start = 0
  const lines = t.texts.map((s, k) => {
    const chars = [...s]
    const stays = !t.loop && k === t.texts.length - 1
    const typed = chars.length * type + pause
    const line = chars.map((char, j) => ({
      char,
      from: start + j * type,
      to: stays ? Number.POSITIVE_INFINITY : start + typed + (chars.length - 1 - j) * del,
    }))
    start += stays ? chars.length * type : chars.length * (type + del) + pause + TYPE_GAP
    return line
  })
  return { lines, period: Math.max(1, start) }
}
