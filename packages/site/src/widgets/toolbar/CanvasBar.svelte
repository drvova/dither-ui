<!-- The canvas's one bar, at its foot: the view (zoom and fit), what the
  selection is, what to do with it, and Inspect. Every key is always there,
  a glyph with its name, and one that does not apply to the selection is
  disabled, never removed, so the bar keeps its width whatever is picked.
  The words live in the titles and the names; a narrower canvas lets the
  label, then the zoom steps, step out. The agent has every action too
  (`features/agent`). It stands aside while the workbench inspects or
  frames are being picked for the agent (each brings its own bar). -->
<script lang="ts">
  import { DitherIcon, type IconName } from "@dither-ui/kit"
  import Presence from "@dither-ui/kit/svelte/runtime/Presence.svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { copyFramesSvg, SVG_COPY_SAID, saveFramesSvg, type SvgCopy } from "@/entities/artboard"
  import { addReelArtboard, duplicateSelected, editor, groupSelected, removeSelected, replay, selectedArtboard, ungroup } from "@/entities/editor/model/store.svelte"
  import { actualSize, fitAll, startInspecting, zoomIn, zoomOut } from "@/entities/editor/model/view"
  import { evolveSelected } from "@/features/agent/evolve"
  import { handoff } from "@/features/agent/handoff.svelte"
  import { exportArtboardPng } from "@/features/export-image"
  import "./tool.css"
  import "./CanvasBar.css"

  let { onExport, onVideo }: { onExport?: () => void; onVideo?: () => void } = $props()

  /** A key of the bar, and the agent's action that does the same. */
  type Key = {
    id: string
    agent: string
    icon: IconName
    name: string
    keys?: string
    run: () => void
    off?: boolean
    pressed?: boolean
    danger?: boolean
  }
  const titleOf = (k: Key) => (k.keys ? `${k.name} (${k.keys})` : k.name)

  let pngBusy = $state(false)
  const none = $derived(editor.selectedIds.length === 0)
  const grouped = $derived(!!selectedArtboard.value?.groupId)
  // A reel cuts the selected frames (in selection order); reels are not clips.
  const canReel = $derived(
    editor.selectedIds.some((id) => editor.artboards.find((a) => a.id === id)?.widget?.kind !== "reel"),
  )
  const canData = $derived(!!selectedArtboard.value && !selectedArtboard.value.widget)
  // What the last copy did, said in the bar's live label for a moment.
  let copied = $state<SvgCopy | null>(null)
  let copiedTimer: ReturnType<typeof setTimeout> | undefined
  $effect(() => () => clearTimeout(copiedTimer))
  const label = $derived(
    copied
      ? SVG_COPY_SAID[copied]
      : editor.selectedIds.length > 1
        ? `${editor.selectedIds.length} selected`
        : (selectedArtboard.value?.name ?? "Nothing selected"),
  )

  async function savePng() {
    const a = selectedArtboard.value
    if (!a || pngBusy) return
    pngBusy = true
    await exportArtboardPng(a, 2)
    pngBusy = false
  }
  /** The selected frames as drawn, in the canvas's order. */
  const selectedFrames = () => editor.artboards.filter((a) => editor.selectedIds.includes(a.id) && !a.hidden)
  async function copySvg() {
    copied = await copyFramesSvg(selectedFrames())
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => (copied = null), 1800)
  }
  function toggleGroup() {
    const a = selectedArtboard.value
    if (a?.groupId) ungroup(a.groupId)
    else groupSelected()
  }

  /** The bar's keys in groups (a hairline between), each group a row of keys. */
  const groups = $derived<Key[][]>([
    [
      {
        id: "duplicate",
        agent: "duplicate",
        icon: "Copy",
        name: "Duplicate",
        keys: "⌘D",
        run: duplicateSelected,
        off: none,
      },
      {
        id: "group",
        agent: grouped ? "ungroup" : "group",
        icon: "Group",
        name: grouped ? "Ungroup" : "Group",
        keys: grouped ? "⌘⇧G" : "⌘G",
        run: toggleGroup,
        off: none,
      },
      {
        id: "delete",
        agent: "remove_artboard",
        icon: "Trash",
        name: "Delete",
        keys: "⌫",
        run: removeSelected,
        off: none,
        danger: true,
      },
    ],
    [
      { id: "replay", agent: "replay", icon: "Refresh", name: "Replay the animations", run: replay },
      {
        id: "evolve",
        agent: "evolve",
        icon: "Dice",
        name: "Evolve: four seeded variants",
        run: () => evolveSelected(),
        off: none,
      },
      {
        id: "reel",
        agent: "add_reel",
        icon: "Film",
        name: "Reel: play the selected frames in order",
        run: () => addReelArtboard(editor.selectedIds),
        off: !canReel,
      },
      {
        id: "data",
        agent: "update_artboard",
        icon: "Table",
        name: "Edit the chart's data",
        run: () => (editor.dataOpen = !editor.dataOpen),
        off: !canData,
        pressed: editor.dataOpen && canData,
      },
    ],
    [
      {
        id: "code",
        agent: "get_code",
        icon: "Code",
        name: "Export the code",
        run: () => onExport?.(),
        off: none,
      },
      {
        id: "png",
        agent: "export_png",
        icon: "Image",
        name: pngBusy ? "Saving the PNG" : "Save as PNG",
        run: savePng,
        off: none || pngBusy,
      },
      {
        id: "svg-copy",
        agent: "export_svg",
        icon: "Layers",
        name: "Copy as SVG for a design tool",
        run: copySvg,
        off: none,
      },
      {
        id: "svg",
        agent: "export_svg",
        icon: "Download",
        name: "Save as SVG",
        run: () => saveFramesSvg(selectedFrames()),
        off: none,
      },
      {
        id: "video",
        agent: "export_video",
        icon: "Video",
        name: "Export as a video",
        run: () => onVideo?.(),
        off: none,
      },
    ],
    [{ id: "inspect", agent: "inspect", icon: "Inspect", name: "Inspect, measure and annotate", run: startInspecting }],
  ])
</script>

<Presence when={!editor.inspecting && !handoff.picking} name="canvas-bar"
  >{#snippet children(attach)}<div
      {@attach attach}
      class="canvas-bar-scope canvas-bar capsule"
      class:is-raised={editor.dataOpen}
      role="toolbar"
      aria-label="Canvas"
    >
      <div class="zoom">
        <button
          type="button"
          class="tool step"
          data-agent="set_view"
          aria-label="Zoom out"
          title="Zoom out (⌘−)"
          onclick={() => zoomOut()}
        >
          <DitherIcon name="Minus" size={14} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          class="tool pct"
          data-agent="set_view"
          aria-label="Zoom to 100%"
          title="Zoom to 100% (⌘0)"
          onclick={() => actualSize()}>{Math.round(editor.viewport.zoom * 100)}%</button
        >
        <button
          type="button"
          class="tool step"
          data-agent="set_view"
          aria-label="Zoom in"
          title="Zoom in (⌘+)"
          onclick={() => zoomIn()}
        >
          <DitherIcon name="Plus" size={14} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          class="tool"
          data-agent="set_view"
          aria-label="Fit every frame"
          title="Fit every frame (⇧1)"
          onclick={() => fitAll()}
        >
          <DitherIcon name="Maximize" size={14} strokeWidth={1.5} />
        </button>
      </div>
      <span class="rule"></span>
      <span class={cn("what", none && "is-none")} aria-live="polite">{label}</span>
      <!-- By place, not by key: the bar's shape never changes, so a key
        keeps its element (and the focus on it) as what it does turns. -->
      {#each groups as row, i}<span class={cn("rule", i === 0 && "what-rule")}></span>{#each row as k}<button
            type="button"
            class={cn("tool", k.danger && "text-destructive")}
            disabled={k.off}
            aria-label={k.name}
            aria-pressed={k.pressed}
            title={titleOf(k)}
            data-key={k.id}
            data-agent={k.agent}
            onclick={() => k.run()}
          >
            <DitherIcon name={k.icon} size={14} strokeWidth={1.5} />
          </button>{/each}{/each}
    </div>{/snippet}</Presence
>
