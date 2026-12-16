<!-- The selected frame as a Svelte component in the reader's styling system
  (Tailwind as generated, or a stylesheet or CSS Modules; the kit components
  keep their own styles), a stylesheet shown under the component where the
  system keeps one; every frame downloaded as its own files; the frame as a
  layered SVG for a design tool. -->
<script lang="ts">
  import { DitherFocusScope, DitherIcon } from "@dither-ui/kit"
  import Presence from "@dither-ui/kit/svelte/runtime/Presence.svelte"
  import { copyText } from "@dither-ui/kit/engine"
  import { type Artboard, copyFramesSvg, SVG_COPY_SAID, saveFramesSvg, type SvgCopy } from "@/entities/artboard"
  import { frameCode, shown } from "@/entities/artboard/code"
  import { editor, selectedArtboard } from "@/entities/editor/model/store.svelte"
  import { download } from "@/shared/lib/files"
  import { setStyling, STYLING_LABELS, STYLINGS } from "@/shared/lib/restyle"
  import { chosenStyling } from "@/shared/lib/styling-choice"
  import CodeBlock from "@/shared/ui/CodeBlock.svelte"
  import Segmented from "@/shared/ui/Segmented.svelte"
  import "./ExportDialog.css"

  let { open, onClose }: { open: boolean; onClose?: () => void } = $props()

  const code = $derived.by(() => {
    const a = selectedArtboard.value
    return a ? shown(frameCode(a, chosenStyling())) : "<!-- select an artboard -->"
  })

  let closeRef: HTMLButtonElement | undefined = $state()
  // From the first run: the dialog is mounted with `open` already true, so
  // focus (and the Escape listener that rides on it) must reach the dialog
  // then too.
  $effect(() => {
    if (open) queueMicrotask(() => closeRef?.focus())
  })

  let copied = $state(false)
  let copyTimer: ReturnType<typeof setTimeout> | undefined
  async function copy() {
    const done = await copyText(code)
    copied = done
    clearTimeout(copyTimer)
    if (done) copyTimer = setTimeout(() => (copied = false), 1500)
  }

  // The frame as a layered SVG for a design tool, and what the copy did.
  let svgCopied = $state<SvgCopy | null>(null)
  let svgTimer: ReturnType<typeof setTimeout> | undefined
  async function copySvg() {
    const a = selectedArtboard.value
    if (!a) return
    svgCopied = await copyFramesSvg([a])
    clearTimeout(svgTimer)
    svgTimer = setTimeout(() => (svgCopied = null), 1800)
  }
  $effect(() => () => {
    clearTimeout(copyTimer)
    clearTimeout(svgTimer)
  })

  /** Download every artboard as its own .svelte file, each with the
   * stylesheet it imports where the styling system keeps one (staggered so
   * the browser accepts the download burst as one user gesture). */
  async function downloadAll() {
    for (const a of editor.artboards as Artboard[]) {
      const f = frameCode(a, chosenStyling())
      for (const [name, text] of [[f.file, f.code], ...(f.sheet ? [[f.sheet.file, f.sheet.text]] : [])]) {
        download(new Blob([text], { type: "text/plain" }), name)
        await new Promise((r) => setTimeout(r, 120))
      }
    }
  }
  // Heard on the dialog, so the key stops here, before the canvas's own keys
  // on the window.
  function onKeydown(e: KeyboardEvent) {
    if (e.key !== "Escape") return
    e.stopPropagation()
    onClose?.()
  }
</script>

<Presence when={open} name="dk-fade"
  >{#snippet children(attach)}<!-- svelte-ignore a11y_click_events_have_key_events --><div
      {@attach attach}
      role="dialog"
      tabindex={-1}
      aria-modal="true"
      aria-label="Export code"
      class="export-dialog-scope fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
      onclick={(e) => e.target === e.currentTarget && onClose?.()}
      onkeydown={onKeydown}
    >
      <DitherFocusScope autofocus={false} class="hardshell flex max-h-[80dvh] w-full max-w-2xl flex-col bg-card">
        <div class="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <span class="text-sm font-medium">Export as a Svelte component</span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              title="Download every artboard as its own .svelte file ({editor.artboards.length})"
              class="rounded-lg border border-border px-3 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              onclick={downloadAll}>Download all ({editor.artboards.length})</button
            >
            <button
              type="button"
              class="rounded-lg border border-border px-3 py-1 text-[11px] transition-colors"
              class:text-foreground={copied}
              class:text-muted-foreground={!copied}
              class:hover:text-foreground={!copied}
              onclick={copy}>{copied ? "Copied" : "Copy"}</button
            >
            <button
              bind:this={closeRef}
              type="button"
              class="flex size-7 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Close"
              onclick={() => onClose?.()}
            >
              <DitherIcon name="Close" size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>
        <div class="border-b border-border/60 px-4 py-2">
          <Segmented
            options={STYLINGS}
            labels={STYLING_LABELS}
            modelValue={chosenStyling()}
            label="styling"
            onUpdateModelValue={setStyling}
          />
        </div>
        <div class="overflow-auto p-4">
          <CodeBlock {code} />
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-3">
          <span class="text-[11px] text-muted-foreground" aria-live="polite"
            >{svgCopied ? SVG_COPY_SAID[svgCopied] : "Layered vector, for Figma, Illustrator, Sketch or Penpot"}</span
          >
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="rounded-lg border border-border px-3 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
              disabled={!selectedArtboard.value}
              onclick={copySvg}>Copy as SVG</button
            >
            <button
              type="button"
              class="rounded-lg border border-border px-3 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
              disabled={!selectedArtboard.value}
              onclick={() => selectedArtboard.value && saveFramesSvg([selectedArtboard.value])}>Download SVG</button
            >
          </div>
        </div>
      </DitherFocusScope>
    </div>{/snippet}</Presence
>
