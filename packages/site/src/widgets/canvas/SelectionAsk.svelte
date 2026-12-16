<!-- A small composer at the selection: one frame selected, a line under it
  to ask the agent about that frame. The message goes to the agent panel
  (which opens) with the frame as its context, like one typed there. It
  stays out of the way while a pointer moves frames, while picking, and
  when the frame is off the canvas; it moves above the frame when there is
  no room under it. -->
<script lang="ts">
  import { DitherIcon } from "@dither-ui/kit"
  import { editor } from "@/entities/editor/model/store.svelte"
  import { askAgent, handoff } from "@/features/agent/handoff.svelte"
  import "./SelectionAsk.css"

  const MIN = 240
  const MAX = 380
  const H = 36
  const GAP = 10
  /** The canvas's foot its bar stands in (40px tall, 12px up), which the ask
   * keeps clear of. */
  const FOOT = 60

  let {
    held,
  }: {
    /** A pointer is down on the canvas (a drag, a resize, a marquee). */
    held: boolean
  } = $props()

  const frame = $derived.by(() => {
    if (held || handoff.picking || editor.inspecting || editor.selectedIds.length !== 1) return null
    const a = editor.artboards.find((x) => x.id === editor.selectedIds[0])
    return a && !a.hidden ? a : null
  })
  const place = $derived.by(() => {
    const a = frame
    if (!a) return null
    const { x, y, zoom } = editor.viewport
    const left = a.x * zoom + x
    const top = a.y * zoom + y
    const bottom = (a.y + a.h) * zoom + y
    const width = Math.min(MAX, Math.max(MIN, a.w * zoom))
    // Under the frame, else above its label, else not at all.
    const at =
      bottom + GAP + H <= editor.stage.h - FOOT ? bottom + GAP : top - 28 - GAP - H >= 0 ? top - 28 - GAP - H : null
    if (at === null || left + width < 0 || left > editor.stage.w) return null
    return { left: Math.min(Math.max(8, left), Math.max(8, editor.stage.w - width - 8)), top: at, width }
  })

  let text = $state("")
  let field: HTMLInputElement | undefined = $state()
  function go() {
    const a = frame
    if (!a || !text.trim()) return
    askAgent(text, [a.id])
    text = ""
    field?.blur()
  }
</script>

{#if frame && place}<form
    class="selection-ask-scope ask"
    style:left="{place.left}px"
    style:top="{place.top}px"
    style:width="{place.width}px"
    onsubmit={(e) => {
      e.preventDefault()
      go()
    }}
    onpointerdown={(e) => e.stopPropagation()}
  >
    <DitherIcon class="mark" name="Bot" size={13} strokeWidth={1.5} />
    <input
      bind:this={field}
      value={text}
      name="selection-ask"
      type="text"
      placeholder="Ask about {frame.name}"
      aria-label="Ask the agent about {frame.name}"
      autocomplete="off"
      spellcheck={false}
      oninput={(e) => (text = e.currentTarget.value)}
      onkeydown={(e) => e.key === "Escape" && field?.blur()}
    />
    <button
      type="submit"
      class="go"
      class:key-chrome={!!text.trim()}
      disabled={!text.trim()}
      aria-label="Send to the agent"
    >
      <DitherIcon name="ArrowUp" size={12} strokeWidth={2} />
    </button>
  </form>{/if}
