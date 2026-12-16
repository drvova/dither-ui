// The controls' input rules: what a typed, pasted or pressed value becomes
// in a phone, money, shortcut, code or one-time-code field, and a number
// held to its step and bounds. Framework-free: every layer's field reads
// its events and hands the value here.

import { isTab } from "./keys"

/** Digits normalized into the (415) 555-2671 shape (10-digit NANP input). */
export function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 10)
  if (d.length === 0) return ""
  if (d.length <= 3) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
}

/** A money draft as a plain decimal string: digits, one dot, two decimals. */
export function sanitizeCurrency(raw: string): string {
  const oneDot = raw.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1")
  const [whole = "", ...rest] = oneDot.split(".")
  return rest.length > 0 ? `${whole}.${rest.join("").slice(0, 2)}` : whole
}

/** A money value as a blurred field shows it: thousands grouped in the
 * locale, the decimals it was typed with (at most two); a value that is
 * not a number as it stands. */
export function currencyDisplay(value: string, locale: string): string {
  if (value === "") return ""
  const n = Number(value)
  if (Number.isNaN(n)) return value
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: value.includes(".") ? Math.min(value.split(".")[1].length, 2) : 0,
    maximumFractionDigits: 2,
  }).format(n)
}

/** Keys that hold until a non-modifier arrives. */
const MODIFIERS = new Set(["Control", "Shift", "Alt", "Meta", "CapsLock", "OS"])

function hotkeyKey(key: string): string {
  if (key === " ") return "Space"
  if (key.length === 1) return key.toUpperCase()
  return key
}

type KeyPress = Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "altKey" | "shiftKey" | "metaKey" | "repeat">

/** What a key pressed in a shortcut field does: `pass` (Tab and Shift+Tab
 * move focus on, never a shortcut), `clear` (Escape), `hold` (a modifier
 * alone, or a repeat), or a `combo` in the shape `Ctrl+Shift+K` (Ctrl,
 * Alt, Shift, Meta, then the key, a letter in capitals, space as `Space`). */
export type HotkeyPress = { kind: "pass" } | { kind: "clear" } | { kind: "hold" } | { kind: "combo"; combo: string }

export function readHotkey(e: KeyPress): HotkeyPress {
  if (isTab(e) && !e.ctrlKey && !e.altKey && !e.metaKey) return { kind: "pass" }
  if (e.key === "Escape") return { kind: "clear" }
  if (MODIFIERS.has(e.key) || e.repeat) return { kind: "hold" }
  const parts: string[] = []
  if (e.ctrlKey) parts.push("Ctrl")
  if (e.altKey) parts.push("Alt")
  if (e.shiftKey) parts.push("Shift")
  if (e.metaKey) parts.push("Meta")
  parts.push(hotkeyKey(e.key))
  return { kind: "combo", combo: parts.join("+") }
}

/** A code field's indent. */
const CODE_TAB = "  "

/** A code field's text after Tab (an indent replaces the selection) or
 * Shift+Tab (`dedent`: the caret's line loses one indent), with the
 * selection it leaves. */
export function indentCode(
  value: string,
  start: number,
  end: number,
  dedent: boolean,
): { value: string; start: number; end: number } {
  if (dedent) {
    const lineStart = value.lastIndexOf("\n", start - 1) + 1
    const hadTab = value.startsWith(CODE_TAB, lineStart)
    const removed = hadTab ? CODE_TAB.length : 0
    const next = value.slice(0, lineStart) + (hadTab ? value.slice(lineStart + removed) : value.slice(lineStart))
    return { value: next, start: Math.max(lineStart, start - removed), end: Math.max(lineStart, end - removed) }
  }
  const caret = start + CODE_TAB.length
  return { value: value.slice(0, start) + CODE_TAB + value.slice(end), start: caret, end: caret }
}

/** A one-time code as its `length` boxes, a character each, empty past its end. */
export const otpDigits = (code: string, length: number): string[] => Array.from({ length }, (_, i) => code[i] ?? "")

/** What a box keeps of what was typed into it: its last digit, or nothing. */
export const otpDigit = (raw: string): string => raw.replace(/\D/g, "").slice(-1)

/** The digits of a paste, at most `length`. */
export const otpPaste = (text: string, length: number): string => text.replace(/\D/g, "").slice(0, length)

/** `value` on the grid of `step` from `base` (from 0 without one), held
 * between `min` and `max` where they are given. */
export function snapStep(value: number, step: number, base?: number, min?: number, max?: number): number {
  let v = base === undefined ? Math.round(value / step) * step : base + Math.round((value - base) / step) * step
  if (min !== undefined) v = Math.max(min, v)
  if (max !== undefined) v = Math.min(max, v)
  return v
}
