<!-- Hover (and keyboard focus) state as scoped-slot data: no refs, no
  manual listeners. Focus is tracked alongside the pointer so keyboard users
  get the same reveal. `class` and other attrs fall through to the block
  untouched; its own listeners sit beside any the caller hands it. -->
<script lang="ts">
  import type { Attachment } from "svelte/attachments"
  import type { HoverAreaProps, HoverAreaScope } from "./props"

  let { children, ...rest }: HoverAreaProps = $props()
  let hovered = $state(false)
  let focused = $state(false)

  // Read through getters, so what the slot renders from them follows them.
  const scope: HoverAreaScope = {
    get hovered() {
      return hovered
    },
    get focused() {
      return focused
    },
  }

  const listen: Attachment<HTMLElement> = (node) => {
    const on: [string, () => void][] = [
      ["pointerenter", () => (hovered = true)],
      ["pointerleave", () => (hovered = false)],
      ["focusin", () => (focused = true)],
      ["focusout", () => (focused = false)],
    ]
    for (const [type, fn] of on) node.addEventListener(type, fn)
    return () => {
      for (const [type, fn] of on) node.removeEventListener(type, fn)
    }
  }
</script>

<div {...rest} {@attach listen}>{@render children?.(scope)}</div>
