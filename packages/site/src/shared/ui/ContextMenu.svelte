<!-- A menu opened at a point, in a portal: the first item takes focus, the
  arrows walk it, Escape, a press outside or the window losing focus close
  it. Opened at the pointer, then moved in once measured: a long press on a
  row at the window's right edge must not open a menu half off it. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { DitherPortal as Portal } from "@dither-ui/kit"
  import { inView } from "@dither-ui/kit/engine"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { focusFirstMenuItem, menuKeydown } from "@/shared/lib/menu"
  import type { ContextMenuProps, MenuItem } from "./props"

  let { x, y, items, onClose }: ContextMenuProps = $props()

  function run(it: MenuItem) {
    if (it.disabled || it.divider) return
    it.onClick?.()
    onClose?.()
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") onClose?.()
  }
  const close = () => onClose?.()

  let root = $state<HTMLDivElement>()
  const at = $derived.by(() => {
    const point = { x, y }
    return root ? inView(point, root.getBoundingClientRect(), { width: innerWidth, height: innerHeight }) : point
  })

  onMount(() => {
    queueMicrotask(() => focusFirstMenuItem(root ?? null))
    // defer so the opening click doesn't immediately close it
    const listen = setTimeout(() => {
      window.addEventListener("pointerdown", close)
      window.addEventListener("keydown", onKey)
      window.addEventListener("blur", close)
    }, 0)
    return () => {
      clearTimeout(listen)
      window.removeEventListener("pointerdown", close)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("blur", close)
    }
  })
</script>

<Portal
  ><div
    bind:this={root}
    role="menu"
    tabindex="-1"
    aria-orientation="vertical"
    onkeydown={menuKeydown}
    class="fixed z-[100] min-w-[172px] rim rounded-2xl bg-card p-1 font-mono text-foreground shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)]"
    style:left={`${at.x}px`}
    style:top={`${at.y}px`}
    onpointerdown={(e) => e.stopPropagation()}
    oncontextmenu={(e) => e.preventDefault()}
  >{#each items as it, i (i)}{#if it.divider}<div role="separator" class="my-1 h-px bg-border"></div>{:else}<button
          type="button"
          role="menuitem"
          disabled={it.disabled}
          class={cn(
            "flex w-full items-center rounded-md px-2 py-1.5 text-left text-[13px] transition-colors disabled:pointer-events-none disabled:opacity-40",
            it.danger ? "text-destructive hover:bg-destructive/10" : "text-foreground hover:bg-background",
          )}
          onclick={() => run(it)}>{it.label}</button
        >{/if}{/each}</div
  ></Portal>
