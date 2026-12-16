<!-- Native video under dither chrome — play, a dithered scrubber, volume,
  playback rate, tabular time, mute, fullscreen, and player keyboard:
  Space/K play · ←→ seek 5s · ↑↓ volume · M mute · F fullscreen.
  No src renders an honest empty face so previews never look broken. -->
<script lang="ts">
  import { onMount } from "svelte"
  import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import {
    enterFullscreen,
    nextRate,
    playerKey,
    playerTimeLabel,
    seekBy,
    togglePlayback,
    volumeWritable,
    writeVolume,
  } from "@dither-ui/kit/engine/player.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Slider from "../controls/Slider.svelte"
  import type { DitherVideoPlayerProps } from "./props"

  let { src, poster, label = "Video", color = "blue" as PixelColor, class: className }: DitherVideoPlayerProps = $props()

  const btn = [
    "grid size-8 place-items-center rounded-md text-[12px] text-muted-foreground transition-colors hover:bg-card hover:text-foreground",
    CONTROL_BUTTON,
  ]

  let element: HTMLVideoElement | undefined = $state()
  /** The video, while there is one to play. */
  const video = () => (src ? element : undefined)
  let host: HTMLDivElement | undefined = $state()
  let playing = $state(false)
  let muted = $state(false)
  let time = $state(0)
  let duration = $state(0)
  let volume = $state(1)
  let rate = $state(1)
  let volumeOk = $state(true)
  // Probed once in the page (a server render has no element to ask, and shows it).
  onMount(() => {
    volumeOk = volumeWritable()
  })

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
    muted = v.muted
  }
  function volumeTo(v: number | [number, number]) {
    const el = video()
    if (el && typeof v === "number") writeVolume(el, v)
  }
  function cycleRate() {
    const el = video()
    if (!el) return
    const next = nextRate(rate)
    el.playbackRate = next
    rate = next
  }
  function onKey(e: KeyboardEvent) {
    const el = src ? video() : undefined
    if (!el) return
    const action = playerKey(e)
    if (action?.kind === "toggle") toggle()
    else if (action?.kind === "seek") seekBy(el, action.by, duration)
    else if (action?.kind === "volume") writeVolume(el, el.volume + action.by)
    else if (action?.kind === "mute") toggleMute()
    else if (action?.kind === "fullscreen") fullscreen()
  }
  function fullscreen() {
    enterFullscreen(host, video())
  }

  const timeLabel = $derived(playerTimeLabel(time, duration))
</script>

<!-- A player the keyboard drives: a named group taking focus, as its Solid twin. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  bind:this={host}
  role="group"
  aria-label={label}
  tabindex="0"
  class={cn("overflow-hidden rounded-lg border border-border/60 bg-background/80 font-mono", CONTROL_BUTTON, className)}
  onkeydown={onKey}
  ><div class="relative aspect-video bg-background"
    >{#if src}<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions, a11y_media_has_caption --><video
        bind:this={element}
        {src}
        {poster}
        aria-label={label}
        class="h-full w-full object-contain"
        playsinline
        onclick={toggle}
        onplay={() => (playing = true)}
        onpause={() => (playing = false)}
        ontimeupdate={() => (time = element?.currentTime ?? 0)}
        ondurationchange={() => (duration = element?.duration ?? 0)}
        onvolumechange={() => ((muted = element?.muted ?? false), (volume = element?.volume ?? 1))}
      ></video>{:else}<div class="grid h-full w-full place-items-center" aria-hidden="true"
        ><div class="text-center"
          ><span class="mx-auto block size-3 rounded-[2px] bg-border"></span><p
            class="mt-2 text-[11px] text-muted-foreground">No source.</p
          ></div
        ></div
      >{/if}</div
  ><div class="grid gap-1.5 border-t border-border/60 p-2"
    ><Slider
      modelValue={time}
      min={0}
      max={Math.max(1, duration)}
      step={0.1}
      label="Seek"
      {color}
      disabled={!src}
      class="w-full"
      onUpdateModelValue={seek}
    /><div class="flex items-center gap-1"
      ><button type="button" class={cn(btn)} aria-label={playing ? "Pause" : "Play"} disabled={!src} onclick={toggle}
        ><span aria-hidden="true">{playing ? "❚❚" : "▶"}</span></button
      ><button
        type="button"
        class={cn(btn)}
        aria-label={muted ? "Unmute" : "Mute"}
        disabled={!src}
        onclick={toggleMute}><span aria-hidden="true">{muted ? "○" : "●"}</span></button
      >{#if volumeOk}<Slider
          modelValue={muted ? 0 : volume}
          min={0}
          max={1}
          step={0.05}
          label="Volume"
          {color}
          disabled={!src}
          class="w-20"
          onUpdateModelValue={volumeTo}
        />{/if}<button
        type="button"
        class={cn(btn, "w-10 text-[10px] tabular-nums")}
        aria-label={`Playback speed ${rate}x`}
        disabled={!src}
        onclick={cycleRate}>{rate}×</button
      ><span class="px-1.5 text-[10px] tabular-nums text-muted-foreground">{timeLabel}</span><button
        type="button"
        class={cn(btn, "ml-auto")}
        aria-label="Fullscreen"
        disabled={!src}
        onclick={fullscreen}><span aria-hidden="true">⛶</span></button
      ></div
    ></div
  ></div
>
