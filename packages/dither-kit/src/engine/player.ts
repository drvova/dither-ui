// What DitherVideoPlayer does to its media element, framework-free: play
// and pause, volume, seeking, the playback rates, fullscreen, the time
// label and the player's keyboard.

/** The playback rates the speed key cycles through. */
export const PLAYBACK_RATES = [1, 1.25, 1.5, 2]

/** The rate after `rate`, wrapping. */
export const nextRate = (rate: number): number =>
  PLAYBACK_RATES[(PLAYBACK_RATES.indexOf(rate) + 1) % PLAYBACK_RATES.length]

/** Seconds as m:ss. */
export function formatPlayerTime(s: number): string {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${String(sec).padStart(2, "0")}`
}

/** The player's tabular time: where it is of how long. */
export const playerTimeLabel = (time: number, duration: number): string =>
  `${formatPlayerTime(time)} / ${formatPlayerTime(duration)}`

/** Whether a media element's volume takes a write here. iOS ties it to the
 * hardware buttons and ignores a write, so the volume slider shows only
 * where a write sticks; asked of a probe element in the page. */
export function volumeWritable(): boolean {
  const probe = document.createElement("video")
  try {
    // WebKit says so where it knows (a write there can read back, then revert).
    if (probe.matches(":volume-locked")) return false
  } catch {
    // an engine without the selector: the write below tells
  }
  probe.volume = 0.5
  return probe.volume === 0.5
}

/** Plays a paused element, pauses a playing one. A source this browser
 * cannot play, or a play it refuses (autoplay rules), leaves it paused: the
 * element's own events say so, nothing throws. */
export function togglePlayback(v: HTMLMediaElement): void {
  if (v.paused) v.play().catch(() => {})
  else v.pause()
}

/** Sets the volume within 0..1, muted at 0. */
export function writeVolume(el: HTMLMediaElement, v: number): void {
  el.volume = Math.min(1, Math.max(0, v))
  el.muted = el.volume === 0
}

/** Moves the playhead by `delta` seconds, within 0..duration. */
export function seekBy(el: HTMLMediaElement, delta: number, duration: number): void {
  el.currentTime = Math.min(duration, Math.max(0, el.currentTime + delta))
}

/** The player full screen. An iPhone has no element fullscreen; its video
 * takes the system's own. A request the browser refuses (a window without
 * focus, a frame not allowed it) leaves the player as it stands. */
export function enterFullscreen(host: HTMLElement | undefined, video: HTMLVideoElement | undefined): void {
  if (host?.requestFullscreen) host.requestFullscreen().catch(() => {})
  else (video as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | undefined)?.webkitEnterFullscreen?.()
}

/** What a key asks of the player. */
export type PlayerAction =
  | { kind: "toggle" }
  | { kind: "seek"; by: number }
  | { kind: "volume"; by: number }
  | { kind: "mute" }
  | { kind: "fullscreen" }

/** The player keyboard: Space/K play · ←→ seek 5s · ↑↓ volume · M mute ·
 * F fullscreen; null for any other key, and while a control inside owns
 * the key (a key's own press, a slider's arrows). A key the page would
 * otherwise act on (scrolling) is kept from it. */
export function playerKey(e: KeyboardEvent): PlayerAction | null {
  const target = e.target as HTMLElement
  const tag = target.tagName
  if (tag === "BUTTON" && (e.key === " " || e.key === "Enter")) return null
  if (tag === "INPUT" || target.getAttribute("role") === "slider") return null
  const k = e.key.toLowerCase()
  let action: PlayerAction
  if (e.key === " " || k === "k") action = { kind: "toggle" }
  else if (e.key === "ArrowLeft") action = { kind: "seek", by: -5 }
  else if (e.key === "ArrowRight") action = { kind: "seek", by: 5 }
  else if (e.key === "ArrowUp") action = { kind: "volume", by: 0.1 }
  else if (e.key === "ArrowDown") action = { kind: "volume", by: -0.1 }
  else if (k === "m") return { kind: "mute" }
  else if (k === "f") return { kind: "fullscreen" }
  else return null
  e.preventDefault()
  return action
}
