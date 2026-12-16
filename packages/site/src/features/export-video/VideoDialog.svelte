<!-- The selected frame as a HyperFrames composition: its length, frame rate
  and theme, downloaded as one self-contained HTML file, previewed in the
  player, or rendered by the command it copies. -->
<script lang="ts">
  import { DitherFocusScope, DitherIcon } from "@dither-ui/kit"
  import Presence from "@dither-ui/kit/svelte/runtime/Presence.svelte"
  import { copyText } from "@dither-ui/kit/engine"
  import { untrack } from "svelte"
  import { selectedArtboard } from "@/entities/editor/model/store.svelte"
  import { DEFAULT_VIDEO, type VideoOptions } from "@/entities/video"
  import { defaultSeconds, downloadComposition, playerUrl, renderCommand, videoFileName } from "@/entities/video/video"
  import "./VideoDialog.css"

  let { open, onClose }: { open: boolean; onClose?: () => void } = $props()

  const options = $state<VideoOptions>({ ...DEFAULT_VIDEO })
  const frame = $derived(selectedArtboard.value)
  let busy = $state(false)
  let status = $state("")
  let closeRef: HTMLButtonElement | undefined = $state()
  $effect(() => {
    if (!open) return
    untrack(() => {
      // A reel is as long as its cut; anything else keeps the house default.
      if (frame) options.seconds = defaultSeconds(frame)
      queueMicrotask(() => closeRef?.focus())
    })
  })

  async function download() {
    const a = frame
    if (!a || busy) return
    busy = true
    status = ""
    try {
      status = `saved ${await downloadComposition(a, { ...options })}`
    } catch (e) {
      status = e instanceof Error ? e.message : String(e)
    } finally {
      busy = false
    }
  }
  function preview() {
    if (frame) window.open(playerUrl(frame, options.theme), "_blank", "noopener")
  }
  async function copyCommand() {
    if (!frame) return
    status = (await copyText(renderCommand(frame))) ? "Command copied" : "Clipboard unavailable"
  }
  const setSeconds = (v: number) => (options.seconds = Math.min(600, Math.max(1, Number(v) || 1)))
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
      aria-label="Export video"
      class="video-dialog-scope fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
      onclick={(e) => e.target === e.currentTarget && onClose?.()}
      onkeydown={onKeydown}
    >
      <DitherFocusScope autofocus={false} class="hardshell flex w-full max-w-md flex-col bg-card">
        <div class="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <span class="text-sm font-medium">Export as video</span>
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

        {#if frame}{@const a = frame}<div class="grid gap-4 p-4 text-[12px]">
            <p class="m-0 text-muted-foreground">
              <span class="text-foreground">{a.name}</span> ({a.w}×{a.h}) is the video frame. For 1080p, size it
              960×540 and render with <code class="text-foreground">--resolution landscape</code> (an integer upscale,
              finer dither, same design).
            </p>

            <div class="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
              <label for="video-seconds" class="text-muted-foreground">length</label>
              <div class="flex items-center gap-2">
                <input
                  id="video-seconds"
                  value={options.seconds}
                  oninput={(e) => setSeconds(parseFloat(e.currentTarget.value))}
                  type="number"
                  min="1"
                  max="600"
                  step="0.5"
                  name="video-seconds"
                  class="field w-20"
                />
                <span class="text-muted-foreground">seconds</span>
              </div>

              <span id="video-fps-label" class="text-muted-foreground">frame rate</span>
              <div class="flex gap-1" role="group" aria-labelledby="video-fps-label">
                {#each [24, 30, 60] as const as f (f)}<button
                    type="button"
                    class="chip"
                    aria-pressed={options.fps === f}
                    onclick={() => (options.fps = f)}>{f} fps</button
                  >{/each}
              </div>

              <span id="video-theme-label" class="text-muted-foreground">theme</span>
              <div class="flex gap-1" role="group" aria-labelledby="video-theme-label">
                {#each ["dark", "light"] as const as t (t)}<button
                    type="button"
                    class="chip"
                    aria-pressed={options.theme === t}
                    onclick={() => (options.theme = t)}>{t}</button
                  >{/each}
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button type="button" class="action key-chrome" disabled={busy} onclick={download}
                >{busy ? "Building…" : `Download ${videoFileName(a)}`}</button
              >
              <button type="button" class="action" onclick={preview}>Preview</button>
              <button type="button" class="action" onclick={copyCommand}>Copy the render command</button>
            </div>
            <p class="m-0 min-h-4 text-muted-foreground" aria-live="polite">{status}</p>

            <p class="m-0 leading-relaxed text-muted-foreground">
              A <a
                href="https://github.com/heygen-com/hyperframes"
                target="_blank"
                rel="noreferrer"
                class="underline underline-offset-2 text-foreground">HyperFrames</a
              > composition: one self-contained HTML file. Render it with
              <code class="text-foreground">{renderCommand(a)}</code> (Node 22 + FFmpeg). Same seeds, same time, same pixels
              on every run; simulation backgrounds render with <code class="text-foreground">--workers 1</code>. Any
              engine:
              <code class="text-foreground">npm run frames -- {videoFileName(a)} --browser webkit --mp4 out.mp4</code>
              seeks the file frame by frame in Playwright's WebKit, Firefox or Chromium. Your coding agent can do this too:
              ask it to export the frame as a video.
            </p>
          </div>{:else}<p class="m-0 p-4 text-[12px] text-muted-foreground">Select a frame first.</p>{/if}
      </DitherFocusScope>
    </div>{/snippet}</Presence
>
