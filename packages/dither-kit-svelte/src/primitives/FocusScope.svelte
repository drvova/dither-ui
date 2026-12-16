<!-- Focus management for overlays and popovers: `autofocus` moves focus
  into the scope on mount (first focusable, else the scope itself),
  `trapped` keeps Tab/Shift+Tab cycling inside it, and `restoreFocus` hands
  focus back to whatever had it before: the a11y contract every modal in
  this kit obeys. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { reachableIn, scopeTab } from "@dither-ui/kit/engine/keys.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { FocusScopeProps } from "./props"

  let {
    autofocus = true,
    trapped = true,
    restoreFocus = true,
    class: className,
    children,
    ...rest
  }: FocusScopeProps = $props()

  let root: HTMLDivElement | undefined
  let previous: HTMLElement | null = null

  function onKeyDown(event: KeyboardEvent) {
    if (trapped && root) scopeTab(event, root)
  }

  onMount(() => {
    previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    // Heard on the element itself, never through delegation: a key pressed
    // in a portal opened from inside this scope (a nested drawer) must not
    // reach this trap, as it does not in the page's own tree.
    const scope = root
    scope?.addEventListener("keydown", onKeyDown)
    if (autofocus) {
      queueMicrotask(() => {
        const items = root ? reachableIn(root) : []
        if (items.length > 0) items[0].focus()
        else root?.focus()
      })
    }
    return () => {
      scope?.removeEventListener("keydown", onKeyDown)
      if (restoreFocus && previous && previous.isConnected) previous.focus()
    }
  })
</script>

<div {...rest} bind:this={root} tabindex="-1" class={cn("", className)}>{@render children?.()}</div>
