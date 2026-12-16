<!-- A line of text over its trigger, shown after a short delay while the
  pointer or focus is on it, hidden as it leaves or on Escape. -->
<script lang="ts">
  import Presence from "../runtime/Presence.svelte"
  import type { DitherTooltipProps } from "./props"
  import "@dither-ui/kit/engine/DitherTooltip.css"

  let { text, delay = 300, children: content }: DitherTooltipProps = $props()

  let shown = $state(false)
  let timer = 0

  function show() {
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      shown = true
    }, delay)
  }
  function hide() {
    clearTimeout(timer)
    shown = false
  }
  function onKeydown(e: KeyboardEvent) {
    if (e.key === "Escape") hide()
  }

  $effect(() => () => clearTimeout(timer))
</script>

<!-- svelte-ignore a11y_no_static_element_interactions --><span
  class="relative inline-block"
  onpointerenter={show}
  onpointerleave={hide}
  onfocusin={show}
  onfocusout={hide}
  onkeydown={onKeydown}
  >{@render content?.()}<Presence when={shown} name="dk-tip"
    >{#snippet children(attach)}<span
        {@attach attach}
        role="tooltip"
        class="absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 rounded border border-border bg-card px-2 py-1 text-[11px] whitespace-nowrap text-foreground"
        >{text}</span
      >{/snippet}</Presence
  ></span
>
