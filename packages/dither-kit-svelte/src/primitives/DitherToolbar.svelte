<!-- A toolbar of buttons, one Tab stop: the arrows, Home and End rove
  between its buttons. -->
<script lang="ts">
  import { onMount } from "svelte"
  import type { Attachment } from "svelte/attachments"
  import { toolbarKeys } from "@dither-ui/kit/engine/keys.ts"
  import type { DitherToolbarProps } from "./props"

  let { label, children }: DitherToolbarProps = $props()
  let root: HTMLDivElement | undefined

  function buttons(): HTMLElement[] {
    return Array.from(root?.querySelectorAll<HTMLElement>("button") ?? [])
  }

  function setStops(active: HTMLElement) {
    for (const b of buttons()) b.tabIndex = b === active ? 0 : -1
  }

  onMount(() => {
    buttons().forEach((b, i) => (b.tabIndex = i === 0 ? 0 : -1))
  })

  function onKeydown(e: KeyboardEvent) {
    const btns = buttons()
    if (!btns.length) return
    const next = toolbarKeys(e.key, btns.indexOf(e.target as HTMLElement), btns.length)
    if (next === null) return
    e.preventDefault()
    e.stopPropagation()
    setStops(btns[next])
    btns[next].focus()
  }

  // A native listener: an arrow it takes must stop here, not at the page.
  const keys: Attachment<HTMLElement> = (node) => {
    node.addEventListener("keydown", onKeydown)
    return () => node.removeEventListener("keydown", onKeydown)
  }
</script>

<div
  bind:this={root}
  role="toolbar"
  aria-label={label}
  class="flex items-center gap-1 rounded-lg border border-border/60 bg-card/50 p-1"
  {@attach keys}
>{@render children?.()}</div>
