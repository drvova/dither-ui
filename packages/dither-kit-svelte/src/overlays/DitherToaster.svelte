<!-- The toasts `toast()` raises, in a portal at the view's corner: each with
  its dithered rail and a key that dismisses it before its time. -->
<script lang="ts">
  import type { Attachment } from "svelte/attachments"
  import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { paintRail } from "@dither-ui/kit/engine/rail.ts"
  import Portal from "../primitives/Portal.svelte"
  import { dismiss, toasts } from "../runtime/toast.svelte"
  import type { DitherToasterProps } from "./props"
  import "@dither-ui/kit/engine/DitherToaster.css"

  let {}: DitherToasterProps = $props()

  const rail =
    (color: PixelColor): Attachment<HTMLCanvasElement> =>
    (el) => {
      requestAnimationFrame(() => paintRail(el, color))
    }
</script>

<Portal
  ><div
    role="status"
    aria-live="polite"
    class="pointer-events-none fixed right-4 bottom-4 z-[60] grid justify-items-end gap-2"
    >{#each toasts as t (t.id)}<div
        class="dk-toast pointer-events-auto flex gap-2 rounded-lg border border-border bg-card px-3 py-2 font-mono text-[12px]"
        ><canvas {@attach rail(t.color)} aria-hidden="true" class="w-[3px] self-stretch" style="image-rendering: pixelated"
        ></canvas><span class="min-w-0 flex-1 self-center">{t.message}</span><button
          type="button"
          aria-label="Dismiss"
          class="self-center text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
          onclick={() => dismiss(t.id)}>×</button
        ></div
      >{/each}</div
  ></Portal
>
