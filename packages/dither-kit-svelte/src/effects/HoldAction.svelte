<!-- Hold-to-complete: press and hold while a liquid fill with a dotted crest
  rises (or slides) toward full; release early and it drains back. Works
  with pointer or a held Enter/Space; completion fires exactly once per
  fill. The fill is a CSS transition over `duration` (`HoldAction.css`): its
  end is the completion, so the hold is timed by what the reader sees. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { HoldActionProps } from "./props"
  import "@dither-ui/kit/engine/HoldAction.css"

  let {
    duration = 1200,
    direction = "vertical",
    color = "orange",
    disabled = false,
    class: className,
    onComplete,
    children,
    ...rest
  }: HoldActionProps = $props()

  let holding = $state(false)
  let done = $state(false)
  let resetTimer: ReturnType<typeof setTimeout> | undefined

  function start() {
    if (disabled || done || holding) return
    holding = true
  }
  function release() {
    holding = false
  }
  /** The fill reached full while held: complete, once. */
  function filled(e: TransitionEvent) {
    if (!holding || e.target !== e.currentTarget || !/^(height|width)$/.test(e.propertyName)) return
    holding = false
    done = true
    onComplete?.()
    resetTimer = setTimeout(() => (done = false), 900)
  }
  function keydown(e: KeyboardEvent) {
    if (e.repeat) return
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      start()
    }
  }
  function keyup(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") release()
  }
  onMount(() => () => clearTimeout(resetTimer))

  const vertical = $derived(direction === "vertical")
</script>

<button
  {...rest}
  type="button"
  {disabled}
  class={cn(
    "relative touch-none overflow-hidden rounded-md border border-border/60 bg-card/60 px-4 py-2.5 font-mono text-[12px] text-muted-foreground transition-colors select-none hover:text-foreground",
    CONTROL_BUTTON,
    (holding || done) && "text-foreground",
    className,
  )}
  onpointerdown={(e) => {
    e.preventDefault()
    start()
  }}
  onpointerup={release}
  onpointerleave={release}
  onpointercancel={release}
  onkeydown={keydown}
  onkeyup={keyup}
  ><span
    aria-hidden="true"
    class={`dk-hold-fill absolute ${vertical ? "inset-x-0 bottom-0" : "inset-y-0 left-0"}`}
    data-axis={vertical ? "y" : "x"}
    data-hold={done ? "done" : holding ? "hold" : undefined}
    style:--dk-hold-ms={`${Math.max(1, duration)}ms`}
    ontransitionend={filled}
    ><span class="absolute inset-0 opacity-20" style:background={cssColor(color)}></span><span
      class={`absolute ${vertical ? "inset-x-0 top-0 h-[3px]" : "inset-y-0 left-full w-[3px] -translate-x-full"}`}
      style:background-image={`radial-gradient(circle, ${cssColor(color)} 1.2px, transparent 1.2px)`}
      style:background-size={vertical ? "5px 3px" : "3px 5px"}
    ></span></span
  ><span class="relative">{#if children}{@render children()}{:else}Hold to confirm{/if}{#if done}{" ✓"}{/if}</span
  >{#if done}<span class="sr-only" role="status">completed</span>{/if}</button
>
