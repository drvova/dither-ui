<!-- A sidebar row's "more" key and its menu: a real menu (focus on its first
  item, arrows between items, Escape or a press outside closes it and hands
  focus back to the key). The row's own actions are its items. -->
<script lang="ts">
  import { DitherIcon } from "@dither-ui/kit"
  import { watching } from "@/entities/editor/model/watch.svelte"
  import { focusBack } from "@/shared/lib/hand"
  import { focusFirstMenuItem, menuKeydown } from "@/shared/lib/menu"
  import type { RowAction } from "./row-menu"
  import "./RowMenu.css"

  let { label, actions }: { label: string; actions: RowAction[] } = $props()

  let open = $state(false)
  let key: HTMLButtonElement | undefined = $state()
  let menu: HTMLDivElement | undefined = $state()

  function close(refocus = true) {
    open = false
    if (refocus) queueMicrotask(() => focusBack(key))
  }
  function run(a: RowAction) {
    close(false)
    a.run()
  }
  function onDown(e: PointerEvent) {
    const t = e.target as Node
    if (!menu?.contains(t) && !key?.contains(t)) close(false)
  }
  watching(
    () => open,
    (v) => {
      if (v) {
        queueMicrotask(() => focusFirstMenuItem(menu ?? null))
        window.addEventListener("pointerdown", onDown, true)
      } else window.removeEventListener("pointerdown", onDown, true)
    },
  )
  $effect(() => () => window.removeEventListener("pointerdown", onDown, true))
</script>

<div class="row-menu-scope row-menu" class:is-open={open}>
  <button
    bind:this={key}
    type="button"
    class="more"
    aria-label={label}
    title={label}
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={(e) => {
      // heard on the key itself, so the press stops here
      e.stopPropagation()
      open = !open
    }}
  >
    <DitherIcon name="MoreHorizontal" size={14} strokeWidth={1.5} />
  </button>
  {#if open}<div
      bind:this={menu}
      role="menu"
      tabindex={-1}
      aria-label={label}
      class="menu rim"
      onkeydown={(e) => {
        menuKeydown(e)
        if (e.key !== "Escape") return
        e.stopPropagation()
        e.preventDefault()
        close()
      }}
    >
      {#each actions as a (a.label)}<button
          type="button"
          role="menuitem"
          class="item"
          class:is-danger={a.danger}
          disabled={a.disabled}
          onclick={() => run(a)}>{a.label}</button
        >{/each}
    </div>{/if}
</div>
