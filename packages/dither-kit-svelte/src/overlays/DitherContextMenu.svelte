<!-- A menu a right-click (or a long press that fires one) opens at the
  pointer, in a portal and kept inside the view: the arrows walk its items,
  Escape, a press elsewhere or the window losing focus close it, and a pick
  reports its label. -->
<script lang="ts">
  import { tick } from "svelte"
  import type { Attachment } from "svelte/attachments"
  import { menuKeys } from "@dither-ui/kit/engine/keys.ts"
  import { inView } from "@dither-ui/kit/engine/place.ts"
  import Portal from "../primitives/Portal.svelte"
  import type { ContextMenuItem, DitherContextMenuProps } from "./props"

  let { items, onSelect, children }: DitherContextMenuProps = $props()

  let pos = $state<{ x: number; y: number } | null>(null)
  let panel: HTMLDivElement | undefined
  let itemRefs: HTMLButtonElement[] = []
  /** Files a row's button under its index: written once, as the row
   * mounts, never again as the list is started over. */
  const itemRef =
    (i: number): Attachment<HTMLButtonElement> =>
    (el) => {
      itemRefs[i] = el
    }

  function onContextmenu(e: MouseEvent) {
    e.preventDefault()
    // An open panel keeps its buttons: only a fresh one fills the list anew.
    if (!pos) itemRefs = []
    pos = { x: e.clientX, y: e.clientY }
    queueMicrotask(async () => {
      await tick()
      // Clamp inside the viewport: menus opened near an edge flip inward.
      const at = pos
      if (panel && at)
        pos = inView(at, panel.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })
      panel?.focus()
    })
  }

  function pick(it: ContextMenuItem) {
    if (it.disabled || it.divider) return
    onSelect?.(it.label ?? "")
    pos = null
  }

  function onKeydown(e: KeyboardEvent) {
    menuKeys(e, itemRefs, () => (pos = null))
  }

  const closePanel = () => {
    pos = null
  }

  // Native listeners: the panel's events stay in the panel (a delegated one
  // would climb out of the portal to this root).
  const bindRoot: Attachment<HTMLDivElement> = (el) => {
    el.addEventListener("contextmenu", onContextmenu)
    return () => el.removeEventListener("contextmenu", onContextmenu)
  }
  const stop = (e: Event) => e.stopPropagation()
  const prevent = (e: Event) => e.preventDefault()
  const bindPanel: Attachment<HTMLDivElement> = (el) => {
    panel = el
    el.addEventListener("pointerdown", stop)
    el.addEventListener("contextmenu", prevent)
    el.addEventListener("keydown", onKeydown)
    return () => {
      el.removeEventListener("pointerdown", stop)
      el.removeEventListener("contextmenu", prevent)
      el.removeEventListener("keydown", onKeydown)
      if (panel === el) panel = undefined
    }
  }
  const bindItem =
    (it: ContextMenuItem): Attachment<HTMLButtonElement> =>
    (el) => {
      const onClick = () => pick(it)
      el.addEventListener("click", onClick)
      return () => el.removeEventListener("click", onClick)
    }

  let timer = 0
  let open = false
  $effect(() => {
    const v = pos !== null
    if (v === open) return
    open = v
    if (v) {
      // defer so the opening press doesn't immediately close it
      timer = window.setTimeout(() => {
        window.addEventListener("pointerdown", closePanel)
        window.addEventListener("blur", closePanel)
      }, 0)
    } else {
      clearTimeout(timer)
      window.removeEventListener("pointerdown", closePanel)
      window.removeEventListener("blur", closePanel)
    }
  })
  $effect(() => () => {
    clearTimeout(timer)
    window.removeEventListener("pointerdown", closePanel)
    window.removeEventListener("blur", closePanel)
  })
</script>

<div {@attach bindRoot}
  >{@render children?.()}<Portal
    >{#if pos}<div
        {@attach bindPanel}
        role="menu"
        tabindex="-1"
        class="fixed z-[100] min-w-[180px] rounded-lg border border-border bg-card p-1 font-mono text-foreground shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)] outline-none"
        style="left: {pos.x}px; top: {pos.y}px"
        >{#each items as it, i}{#if !it.divider}<button
              {@attach itemRef(i)}
              {@attach bindItem(it)}
              type="button"
              role="menuitem"
              disabled={it.disabled}
              class={`flex w-full items-center rounded-md px-2 py-1.5 text-left text-[13px] transition-colors disabled:pointer-events-none disabled:opacity-40 ${
                it.danger ? "text-red-400 hover:bg-red-500/10" : "text-foreground hover:bg-background"
              }`}>{it.label}</button
            >{:else}<div class="my-1 h-px bg-border"></div>{/if}{/each}</div
      >{/if}</Portal
  ></div
>
