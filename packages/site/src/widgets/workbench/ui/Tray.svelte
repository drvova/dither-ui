<!--
  The floating tool tray (after Kobra's): the group switch, the group's
  tools, then the toggles and the utilities. A toolbar: Left/Right move
  between its buttons; every tool names its key.
-->
<script lang="ts">
  import { holdPress } from "./hold"
  import { ICONS, TOGGLES, TOOLS } from "@/widgets/workbench/model/tools"
  import { useBench } from "../context"
  import Icon from "./Icon.svelte"
  import "./Tray.css"

  const b = useBench()
  let bar: HTMLDivElement | undefined = $state()
  const tools = $derived(TOOLS.filter((t) => t.group === b.group()))
  const canUndo = $derived((b.revision(), b.history.canUndo))
  const canRedo = $derived((b.revision(), b.history.canRedo))

  function roam(e: KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return
    e.preventDefault()
    e.stopPropagation()
    const buttons = [...(bar?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])]
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? buttons.length - 1
          : (i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length
    buttons[next]?.focus()
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
  bind:this={bar}
  class={b.settings.tray === "top" ? "wb-tray tray-scope top" : "wb-tray tray-scope"}
  role="toolbar"
  aria-label="Workbench tools"
  {@attach holdPress}
  onkeydown={roam}
  >{#if b.minimized()}<button
      type="button"
      class="wb-key"
      aria-label={`Show the tools${b.tool() ? ` (${b.tool()} in hand)` : ""}`}
      title="Show the tools"
      onclick={() => b.setMinimized(false)}><Icon d={b.group() === 1 ? ICONS.group1 : ICONS.group2} /></button
    >{:else}<div class="wb-seg" role="group" aria-label="Tool group"
      ><button
        type="button"
        class="wb-key"
        aria-pressed={b.group() === 1}
        aria-label="Select and inspect tools (1)"
        aria-keyshortcuts="1"
        title="Inspect tools (1)"
        onclick={() => b.setGroup(1)}><Icon d={ICONS.group1} /></button
      ><button
        type="button"
        class="wb-key"
        aria-pressed={b.group() === 2}
        aria-label="Annotate tools (2)"
        aria-keyshortcuts="2"
        title="Annotate tools (2)"
        onclick={() => b.setGroup(2)}><Icon d={ICONS.group2} /></button
      ></div
    ><span class="wb-sep" aria-hidden="true"></span>{#each tools as t (t.id)}<button
        type="button"
        class="wb-key"
        aria-pressed={b.tool() === t.id}
        aria-label={`${t.label} (${t.key.toUpperCase()})`}
        aria-keyshortcuts={t.key}
        title={`${t.label} (${t.key.toUpperCase()})`}
        onclick={() => b.setTool(t.id)}><Icon d={t.icon} /></button
      >{/each}<span class="wb-sep" aria-hidden="true"></span>{#each TOGGLES as t (t.id)}<button
        type="button"
        class="wb-key"
        aria-pressed={b.toggles[t.id]}
        aria-label={`${t.label} (${t.key.toUpperCase()})`}
        aria-keyshortcuts={t.key}
        title={`${t.label} (${t.key.toUpperCase()})`}
        onclick={() => b.toggle(t.id)}><Icon d={t.icon} /></button
      >{/each}<span class="wb-sep" aria-hidden="true"></span><button
      type="button"
      class="wb-key"
      disabled={!canUndo}
      aria-label="Undo (⌘Z)"
      aria-keyshortcuts="Control+Z Meta+Z"
      title="Undo (⌘Z)"
      onclick={() => b.undo()}><Icon d={ICONS.undo} /></button
    ><button
      type="button"
      class="wb-key"
      disabled={!canRedo}
      aria-label="Redo (⇧⌘Z)"
      aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z"
      title="Redo (⇧⌘Z)"
      onclick={() => b.redo()}><Icon d={ICONS.redo} /></button
    ><button
      type="button"
      class="wb-key"
      aria-label={`${b.feedbackVerb} (K)`}
      aria-keyshortcuts="k"
      title={`${b.feedbackVerb} (K)`}
      onclick={() => b.copyForAgent()}><Icon d={ICONS.agent} /></button
    ><button
      type="button"
      class="wb-key"
      aria-label="Copy as SVG, for a design tool"
      title="Copy as SVG"
      onclick={() => void b.copyAsSvg()}><Icon d={ICONS.svg} /></button
    ><button
      type="button"
      class="wb-key"
      aria-label="Download SVG"
      title="Download SVG"
      onclick={() => void b.downloadSvg()}><Icon d={ICONS.download} /></button
    ><button
      type="button"
      class="wb-key"
      aria-pressed={b.panel() === "settings"}
      aria-label="Settings (,)"
      aria-keyshortcuts=","
      title="Settings (,)"
      onclick={() => b.setPanel(b.panel() === "settings" ? null : "settings")}><Icon d={ICONS.settings} /></button
    ><button
      type="button"
      class="wb-key"
      aria-label="Minimize the tray"
      title="Minimize"
      onclick={() => b.setMinimized(true)}><Icon d="M3.5 8h9" /></button
    >{/if}</div
>
