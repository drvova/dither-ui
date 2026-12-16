<!-- A card hung over its trigger, shown after a delay while the pointer or
  focus is on the trigger, kept open while the pointer moves into it, and
  hidden a moment after it leaves or at once on Escape. -->
<script lang="ts">
  import Presence from "../runtime/Presence.svelte"
  import type { DitherPreviewCardProps } from "./props"
  import "@dither-ui/kit/engine/DitherPreviewCard.css"

  let { delay = 400, trigger, children: content }: DitherPreviewCardProps = $props()

  let shown = $state(false)
  let openTimer = 0
  let closeTimer = 0

  function show() {
    clearTimeout(closeTimer)
    clearTimeout(openTimer)
    openTimer = window.setTimeout(() => {
      shown = true
    }, delay)
  }
  function hide() {
    clearTimeout(openTimer)
    clearTimeout(closeTimer)
    // small close-delay so moving the pointer into the card keeps it open
    closeTimer = window.setTimeout(() => {
      shown = false
    }, 100)
  }
  function keepOpen() {
    clearTimeout(closeTimer)
  }
  function onKeydown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      clearTimeout(openTimer)
      clearTimeout(closeTimer)
      shown = false
    }
  }

  $effect(() => () => {
    clearTimeout(openTimer)
    clearTimeout(closeTimer)
  })
</script>

<!-- svelte-ignore a11y_no_static_element_interactions --><span class="relative inline-block" onkeydown={onKeydown}
  ><span class="inline-block" onpointerenter={show} onpointerleave={hide} onfocusin={show} onfocusout={hide}
    >{@render trigger?.()}</span
  ><Presence when={shown} name="dk-pop"
    >{#snippet children(attach)}<div
        {@attach attach}
        class="absolute bottom-full left-1/2 z-30 mb-1.5 w-64 -translate-x-1/2 rounded-lg border border-border bg-card p-4 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)]"
        onpointerenter={keepOpen}
        onpointerleave={hide}
      >{@render content?.()}</div
      >{/snippet}</Presence
  ></span
>
