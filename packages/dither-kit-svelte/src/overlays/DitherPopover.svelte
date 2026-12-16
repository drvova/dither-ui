<!-- A panel hung under its trigger, opened from outside: a press elsewhere
  or Escape asks it to close. -->
<script lang="ts" module>
  const ALIGN: Record<string, string> = {
    start: "left-0",
    center: "left-1/2 -translate-x-1/2",
    end: "right-0",
  }
</script>

<script lang="ts">
  import Presence from "../runtime/Presence.svelte"
  import type { DitherPopoverProps } from "./props"
  import "@dither-ui/kit/engine/DitherPopover.css"

  let { open, align = "start", onClose, trigger, children: content }: DitherPopoverProps = $props()

  let rootRef: HTMLDivElement | undefined = $state()

  function onOutside(e: PointerEvent) {
    if (rootRef?.contains(e.target as Node)) return
    onClose?.()
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") onClose?.()
  }

  let timer = 0
  // svelte-ignore state_referenced_locally
  let last = open
  $effect(() => {
    const v = open
    if (v === last) return
    last = v
    if (v) {
      // defer so the opening click doesn't immediately close it
      timer = window.setTimeout(() => {
        window.addEventListener("pointerdown", onOutside)
        window.addEventListener("keydown", onKey)
      }, 0)
    } else {
      clearTimeout(timer)
      window.removeEventListener("pointerdown", onOutside)
      window.removeEventListener("keydown", onKey)
    }
  })
  $effect(() => () => {
    clearTimeout(timer)
    window.removeEventListener("pointerdown", onOutside)
    window.removeEventListener("keydown", onKey)
  })
</script>

<div bind:this={rootRef} class="relative inline-block"
  >{@render trigger?.()}<Presence when={open} name="dk-pop"
    >{#snippet children(attach)}<div
        {@attach attach}
        class={`absolute top-full z-30 mt-1.5 min-w-[180px] rounded-lg border border-border bg-card p-3 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)] ${ALIGN[align]}`}
      >{@render content?.()}</div
      >{/snippet}</Presence
  ></div
>
