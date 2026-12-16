<script lang="ts">
  // The player: ONE Studio frame, rendered by the same renderers the Studio
  // uses, at its own size, with none of the editor around it. It is the page
  // a HyperFrames composition carries (the document embedded as JSON, the
  // kit seeked through `hf-seek`) and the page the Studio opens for a live
  // preview (`/play/#doc=<base64url document>`). Nothing here reads the
  // editor's project store, so the document is whatever the page was given
  // (source.ts). A window narrower than the frame (a preview link opened on
  // a phone) shows it scaled down to fit (`fit.ts`); a composition's window
  // is the frame, so there it stands at 1.
  import { onMount } from "svelte"
  import type { Artboard } from "@/entities/artboard"
  import { parseDocument } from "@/entities/editor"
  import FrameRenderer from "@/widgets/frame-renderer/FrameRenderer.svelte"
  import { provideReelPool } from "@/widgets/frame-renderer/pool"
  import { fitScale } from "./fit"
  import type { PlaySource } from "./source"
  import "./PlayPage.css"

  let { source }: { source: PlaySource } = $props()

  const parsed = $derived(parseDocument(source.document))
  // A reel's clips travel in the same document; the renderer cuts between them.
  provideReelPool(() => parsed?.artboards ?? [])
  let room = $state(0)
  onMount(() => {
    const measure = () => (room = document.documentElement.clientWidth)
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  })
  const artboard = $derived.by<Artboard | null>(() => {
    const doc = parsed
    if (!doc) return null
    return (
      doc.artboards.find((a) => a.id === source.artboardId) ??
      doc.artboards.find((a) => !a.hidden) ??
      doc.artboards[0] ??
      null
    )
  })
  const scale = $derived(artboard ? fitScale(artboard.w, room) : 1)
</script>

{#if artboard}
  <div class="play-page-scope play-fit" style:width={`${artboard.w * scale}px`} style:height={`${artboard.h * scale}px`}>
    <div
      class="play-page-scope play-surface bg-card/60 p-3 text-[13px] text-foreground antialiased"
      data-artboard-id={artboard.id}
      style:width={`${artboard.w}px`}
      style:height={`${artboard.h}px`}
      style:transform={scale < 1 ? `scale(${scale})` : undefined}
    >
      <FrameRenderer {artboard} />
    </div>
  </div>
{:else}
  <p class="play-page-scope play-empty">No frame to play. Open this page from the Studio's video export.</p>
{/if}
