<!-- A row of menus: a press opens one, hovering another while one is open
  switches to it, the arrows walk the row and the open menu's items, Escape
  closes it back to its key, and a pick reports the menu and the item. -->
<script lang="ts">
  import type { Attachment } from "svelte/attachments"
  import { menuKeys, stepIndex } from "@dither-ui/kit/engine/keys.ts"
  import Presence from "../runtime/Presence.svelte"
  import type { DitherMenubarProps, MenubarItem, MenubarMenu } from "./props"
  import "@dither-ui/kit/engine/DitherMenubar.css"

  let { menus, onSelect }: DitherMenubarProps = $props()

  let openIndex = $state<number | null>(null)
  let rootRef: HTMLDivElement | undefined = $state()
  const topRefs: HTMLButtonElement[] = []
  let itemRefs: HTMLButtonElement[] = []
  /** Files a row's button under its index: written once, as the row
   * mounts, never again as the list is started over. */
  const itemRef =
    (i: number): Attachment<HTMLButtonElement> =>
    (el) => {
      itemRefs[i] = el
    }
  const topRef =
    (i: number): Attachment<HTMLButtonElement> =>
    (el) => {
      topRefs[i] = el
    }

  /** Open a menu (or none). The item refs start over before the new menu
   * renders into them. */
  function open(v: number | null) {
    if (v !== null && v !== openIndex) itemRefs = []
    openIndex = v
  }

  function toggle(i: number) {
    open(openIndex === i ? null : i)
  }

  function hover(i: number) {
    // desktop menubar behavior: hovering another top item switches the open menu
    if (openIndex !== null && openIndex !== i) open(i)
  }

  function pick(menu: MenubarMenu, it: MenubarItem, i: number) {
    if (it.disabled || it.divider) return
    onSelect?.(menu.label, it.label ?? "")
    open(null)
    topRefs[i]?.focus()
  }

  function moveTop(dir: number) {
    const n = menus.length
    if (!n) return
    const cur = openIndex ?? topRefs.indexOf(document.activeElement as HTMLButtonElement)
    const next = stepIndex(cur, dir, n)
    topRefs[next]?.focus()
    if (openIndex !== null) open(next)
  }

  function onKeydown(e: KeyboardEvent) {
    const at = openIndex
    if (e.key === "ArrowRight") {
      e.preventDefault()
      moveTop(1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      moveTop(-1)
    } else if (at !== null) {
      menuKeys(e, itemRefs, () => {
        open(null)
        topRefs[at]?.focus()
      })
    }
  }

  function onOutside(e: PointerEvent) {
    if (rootRef?.contains(e.target as Node)) return
    open(null)
  }

  let timer = 0
  let last: number | null = null
  $effect(() => {
    const v = openIndex
    if (v === last) return
    const old = last
    last = v
    if (v !== null && old === null) {
      // defer so the opening click doesn't immediately close it
      timer = window.setTimeout(() => window.addEventListener("pointerdown", onOutside), 0)
    } else if (v === null) {
      clearTimeout(timer)
      window.removeEventListener("pointerdown", onOutside)
    }
  })
  $effect(() => () => {
    clearTimeout(timer)
    window.removeEventListener("pointerdown", onOutside)
  })
</script>

<!-- svelte-ignore a11y_interactive_supports_focus --><div
  bind:this={rootRef}
  role="menubar"
  class="inline-flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5"
  onkeydown={onKeydown}
  >{#each menus as menu, mi}<div class="relative inline-block"
      ><button
        {@attach topRef(mi)}
        type="button"
        aria-haspopup="menu"
        aria-expanded={openIndex === mi}
        class={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none ${
          openIndex === mi ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
        onclick={() => toggle(mi)}
        onpointerenter={() => hover(mi)}>{menu.label}</button
      ><Presence when={openIndex === mi} name="dk-pop"
        >{#snippet children(attach)}<div
            {@attach attach}
            role="menu"
            class="absolute top-full left-0 z-30 mt-1.5 min-w-[180px] rounded-lg border border-border bg-card p-1 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)]"
          >{#each menu.items as it, i}{#if !it.divider}<button
                  {@attach itemRef(i)}
                  type="button"
                  role="menuitem"
                  disabled={it.disabled}
                  class={`flex w-full items-center rounded-md px-2 py-1.5 text-left text-[13px] transition-colors disabled:pointer-events-none disabled:opacity-40 ${
                    it.danger ? "text-red-400 hover:bg-red-500/10" : "text-foreground hover:bg-background"
                  }`}
                  onclick={() => pick(menu, it, mi)}>{it.label}</button
                >{:else}<div class="my-1 h-px bg-border"></div>{/if}{/each}</div
          >{/snippet}</Presence
      ></div
    >{/each}</div
>
