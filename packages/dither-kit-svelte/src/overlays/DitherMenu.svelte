<!-- A key that opens a menu below it: the arrows walk its items, Escape
  closes it and hands focus back to the key, a pick reports its label, and a
  press outside closes it. -->
<script lang="ts">
  import type { Attachment } from "svelte/attachments"
  import { menuKeys } from "@dither-ui/kit/engine/keys.ts"
  import Presence from "../runtime/Presence.svelte"
  import type { DitherMenuProps, MenuItem } from "./props"
  import "@dither-ui/kit/engine/DitherMenu.css"

  let { items, onSelect, children }: DitherMenuProps = $props()

  let open = $state(false)
  let root: HTMLDivElement | undefined
  let trigger: HTMLButtonElement | undefined = $state()
  /** The panel's buttons by row; a panel that has left the page keeps none. */
  const itemRefs: HTMLButtonElement[] = []
  /** Files a row's button under its index: written once, as the row
   * mounts, never again as the list is started over. */
  const itemRef =
    (i: number): Attachment<HTMLButtonElement> =>
    (el) => {
      itemRefs[i] = el
    }

  function closeMenu(refocus = false) {
    open = false
    if (refocus) trigger?.focus()
  }

  function pick(it: MenuItem) {
    if (it.disabled || it.divider) return
    onSelect?.(it.label ?? "")
    closeMenu(true)
  }

  function onKeydown(e: KeyboardEvent) {
    if (open) menuKeys(e, itemRefs, () => closeMenu(true))
  }

  function onOutside(e: PointerEvent) {
    if (root?.contains(e.target as Node)) return
    open = false
  }

  /** The root hears its keys on itself, as its Solid twin does. */
  const bindRoot: Attachment<HTMLDivElement> = (el) => {
    root = el
    el.addEventListener("keydown", onKeydown)
    return () => el.removeEventListener("keydown", onKeydown)
  }

  let timer = 0
  let last = false
  $effect(() => {
    const v = open
    if (v === last) return
    last = v
    if (v) {
      // defer so the opening click doesn't immediately close it
      timer = window.setTimeout(() => window.addEventListener("pointerdown", onOutside), 0)
    } else {
      clearTimeout(timer)
      window.removeEventListener("pointerdown", onOutside)
    }
  })
  $effect(() => () => {
    clearTimeout(timer)
    window.removeEventListener("pointerdown", onOutside)
  })
</script>

<div {@attach bindRoot} class="relative inline-block"
  ><button
    bind:this={trigger}
    type="button"
    aria-haspopup="menu"
    aria-expanded={open}
    class="rounded-md border border-border bg-card px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:bg-background focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
    onclick={() => (open = !open)}>{@render children?.()}</button
  ><Presence when={open} name="dk-pop"
    >{#snippet children(attach)}<div
        {@attach attach}
        role="menu"
        class="absolute top-full left-0 z-30 mt-1.5 min-w-[180px] rounded-lg border border-border bg-card p-1 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)]"
      >{#each items as it, i}{#if !it.divider}<button
              {@attach itemRef(i)}
              type="button"
              role="menuitem"
              disabled={it.disabled}
              class={`flex w-full items-center rounded-md px-2 py-1.5 text-left text-[13px] transition-colors disabled:pointer-events-none disabled:opacity-40 ${
                it.danger ? "text-red-400 hover:bg-red-500/10" : "text-foreground hover:bg-background"
              }`}
              onclick={() => pick(it)}>{it.label}</button
            >{:else}<div class="my-1 h-px bg-border"></div>{/if}{/each}</div
      >{/snippet}</Presence
  ></div
>
