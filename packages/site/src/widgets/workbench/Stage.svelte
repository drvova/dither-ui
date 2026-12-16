<!--
  The workbench's overlay, mounted into the preview frame (`Workbench`
  mounts it there): the one SVG layer, the pointer surface under it, the
  note being written, the comment keys and threads, the loupe and the tray.
  Its own element is the overlay, so the frame holds `.wb` directly and the
  frame's radius reaches the layers.
-->
<script lang="ts" module>
  const CURSORS: Record<string, string> = {
    inspect: "crosshair",
    xray: "crosshair",
    type: "text",
    color: "crosshair",
    loupe: "none",
    a11y: "help",
    select: "default",
    arrow: "crosshair",
    pen: "crosshair",
    eraser: "none",
    text: "text",
    comment: "cell",
    shot: "crosshair",
    video: "crosshair",
  }
  const HANDLE_CURSORS: Record<string, string> = {
    nw: "nwse-resize",
    se: "nwse-resize",
    ne: "nesw-resize",
    sw: "nesw-resize",
    rotate: "grab",
  }
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { swatch } from "@/widgets/workbench/model/settings"
  import { provideBench } from "./context"
  import type { StageProps } from "./props"
  import Comments from "./ui/Comments.svelte"
  import Loupe from "./ui/Loupe.svelte"
  import Notes from "./ui/Notes.svelte"
  import Overlay from "./ui/Overlay.svelte"
  import Tray from "./ui/Tray.svelte"

  let { bench: b }: StageProps = $props()
  // svelte-ignore state_referenced_locally
  provideBench(b)
  // The controller runs while its overlay is in the frame.
  onMount(() => {
    b.start()
    return b.stop
  })

  const cursor = $derived(
    b.tool() === "select" && b.handleHover()
      ? HANDLE_CURSORS[b.handleHover()!]
      : b.tool() === "guides"
        ? b.guideAxis() === "x"
          ? "col-resize"
          : "row-resize"
        : (CURSORS[b.tool() ?? ""] ?? "auto"),
  )
</script>

<div
  {@attach (el) => b.setOverlay(el)}
  class={b.capturing() ? "wb capturing" : "wb"}
  style:--wb-hl={swatch(b.settings.highlight)}
  style:--wb-guide={swatch(b.settings.guide)}
  ><Overlay />{#if b.tool()}<div
      class="wb-surface"
      style:cursor
      onpointerdown={b.down}
      onpointermove={b.move}
      onpointerup={b.up}
      onpointercancel={b.up}
      onpointerleave={b.leave}
      ondblclick={b.editAt}
      onwheel={b.wheel}
      oncontextmenu={(e) => e.preventDefault()}
      role="presentation"
    ></div>{/if}<Notes /><Comments />{#if (b.tool() === "loupe" || b.tool() === "color") && b.pointer()}<Loupe
    />{/if}<Tray /></div
>
