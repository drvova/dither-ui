import { createMemo, createSignal, mergeProps, onMount, Show } from "solid-js"
import type { PixelColor } from "../engine/pixel"
import {
  enterFullscreen,
  nextRate,
  playerKey,
  playerTimeLabel,
  seekBy,
  togglePlayback,
  volumeWritable,
  writeVolume,
} from "../engine/player"
import { CONTROL_BUTTON } from "../tailwind/control"
import { cn } from "../tailwind/lib"
import DitherSlider from "./DitherSlider"

export type DitherVideoPlayerProps = {
  /** @docs string: no src renders an honest empty face
   * @default undefined */
  src?: string
  /** @default undefined */
  poster?: string
  /** @docs string: accessible name */
  label?: string
  /** @docs PixelColor: scrubber and volume hue */
  color?: PixelColor
  class?: string
}

const btn = [
  "grid size-8 place-items-center rounded-md text-[12px] text-muted-foreground transition-colors hover:bg-card hover:text-foreground",
  CONTROL_BUTTON,
]

/** Native video under dither chrome — play, a dithered scrubber, volume,
 * playback rate, tabular time, mute, fullscreen, and player keyboard:
 * Space/K play · ←→ seek 5s · ↑↓ volume · M mute · F fullscreen.
 * No src renders an honest empty face so previews never look broken. */
export default function DitherVideoPlayer(raw: DitherVideoPlayerProps) {
  const props = mergeProps({ label: "Video", color: "blue" as PixelColor }, raw)

  let element: HTMLVideoElement | undefined
  /** The video, while there is one to play. */
  const video = () => (props.src ? element : undefined)
  let host: HTMLDivElement | undefined
  const [playing, setPlaying] = createSignal(false)
  const [muted, setMuted] = createSignal(false)
  const [time, setTime] = createSignal(0)
  const [duration, setDuration] = createSignal(0)
  const [volume, setVolume] = createSignal(1)
  const [rate, setRate] = createSignal(1)
  const [volumeOk, setVolumeOk] = createSignal(true)
  // Probed once in the page (a server render has no element to ask, and shows it).
  onMount(() => setVolumeOk(volumeWritable()))

  function toggle() {
    const v = video()
    if (v) togglePlayback(v)
  }
  function seek(t: number | [number, number]) {
    const v = video()
    if (v && typeof t === "number") v.currentTime = t
  }
  function toggleMute() {
    const v = video()
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }
  function volumeTo(v: number | [number, number]) {
    const el = video()
    if (el && typeof v === "number") writeVolume(el, v)
  }
  function cycleRate() {
    const el = video()
    if (!el) return
    const next = nextRate(rate())
    el.playbackRate = next
    setRate(next)
  }
  function onKey(e: KeyboardEvent) {
    const el = props.src ? video() : undefined
    if (!el) return
    const action = playerKey(e)
    if (action?.kind === "toggle") toggle()
    else if (action?.kind === "seek") seekBy(el, action.by, duration())
    else if (action?.kind === "volume") writeVolume(el, el.volume + action.by)
    else if (action?.kind === "mute") toggleMute()
    else if (action?.kind === "fullscreen") fullscreen()
  }
  function fullscreen() {
    enterFullscreen(host, video())
  }

  const timeLabel = createMemo(() => playerTimeLabel(time(), duration()))

  return (
    <div
      ref={(el) => (host = el)}
      role="group"
      aria-label={props.label}
      tabindex="0"
      class={cn(
        "overflow-hidden rounded-lg border border-border/60 bg-background/80 font-mono",
        CONTROL_BUTTON,
        props.class,
      )}
      onKeyDown={onKey}
    >
      <div class="relative aspect-video bg-background">
        <Show
          when={props.src}
          fallback={
            <div class="grid h-full w-full place-items-center" aria-hidden="true">
              <div class="text-center">
                <span class="mx-auto block size-3 rounded-[2px] bg-border" />
                <p class="mt-2 text-[11px] text-muted-foreground">No source.</p>
              </div>
            </div>
          }
        >
          <video
            ref={(el) => (element = el)}
            src={props.src}
            poster={props.poster}
            aria-label={props.label}
            class="h-full w-full object-contain"
            playsinline
            onClick={toggle}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={() => setTime(element?.currentTime ?? 0)}
            onDurationChange={() => setDuration(element?.duration ?? 0)}
            onVolumeChange={() => (setMuted(element?.muted ?? false), setVolume(element?.volume ?? 1))}
          />
        </Show>
      </div>
      <div class="grid gap-1.5 border-t border-border/60 p-2">
        <DitherSlider
          modelValue={time()}
          min={0}
          max={Math.max(1, duration())}
          step={0.1}
          label="Seek"
          color={props.color}
          disabled={!props.src}
          class="w-full"
          onUpdateModelValue={seek}
        />
        <div class="flex items-center gap-1">
          <button
            type="button"
            class={cn(btn)}
            aria-label={playing() ? "Pause" : "Play"}
            disabled={!props.src}
            onClick={toggle}
          >
            <span aria-hidden="true">{playing() ? "❚❚" : "▶"}</span>
          </button>
          <button
            type="button"
            class={cn(btn)}
            aria-label={muted() ? "Unmute" : "Mute"}
            disabled={!props.src}
            onClick={toggleMute}
          >
            <span aria-hidden="true">{muted() ? "○" : "●"}</span>
          </button>
          <Show when={volumeOk()}>
            <DitherSlider
              modelValue={muted() ? 0 : volume()}
              min={0}
              max={1}
              step={0.05}
              label="Volume"
              color={props.color}
              disabled={!props.src}
              class="w-20"
              onUpdateModelValue={volumeTo}
            />
          </Show>
          <button
            type="button"
            class={cn(btn, "w-10 text-[10px] tabular-nums")}
            aria-label={`Playback speed ${rate()}x`}
            disabled={!props.src}
            onClick={cycleRate}
          >
            {rate()}×
          </button>
          <span class="px-1.5 text-[10px] tabular-nums text-muted-foreground">{timeLabel()}</span>
          <button
            type="button"
            class={cn(btn, "ml-auto")}
            aria-label="Fullscreen"
            disabled={!props.src}
            onClick={fullscreen}
          >
            <span aria-hidden="true">⛶</span>
          </button>
        </div>
      </div>
    </div>
  )
}
