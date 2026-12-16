import { createEffect, createMemo, mergeProps, on, onCleanup, onMount, Show } from "solid-js"
import {
  ditherImageRuntime,
  ditherImageSettings,
  type DitherImageOptions,
  type DitherImageState,
} from "../engine/image"
import { precompiledSrc, type DitherRenderMode } from "../engine/precompile"
import { cn } from "../tailwind/lib"
import { useDitherMatrix } from "./runtime/screen"

export type DitherImageProps = DitherImageOptions & {
  /** @default undefined */
  class?: string
}

export default function DitherImage(raw: DitherImageProps) {
  const props = mergeProps({ alt: "", renderMode: "live" as DitherRenderMode }, raw)

  const settings = createMemo(() => ditherImageSettings(props))
  const matrix = useDitherMatrix(() => props.seed)
  const precompiled = createMemo(() => precompiledSrc(props.precompiled))
  const state = createMemo((): DitherImageState => ({
    src: props.src,
    precompiled: !!precompiled(),
    renderMode: props.renderMode,
    settings: settings(),
    matrix: matrix(),
  }))

  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  const runtime = ditherImageRuntime({ box: () => wrap, canvas: () => canvas })
  onMount(() => {
    runtime.mount(state())
    createEffect(on(state, runtime.update, { defer: true }))
  })
  onCleanup(runtime.dispose)

  return (
    <div
      ref={(el) => (wrap = el)}
      role={props.alt ? "img" : undefined}
      aria-label={props.alt || undefined}
      aria-hidden={props.alt ? undefined : "true"}
      class={cn("relative overflow-hidden", props.class)}
    >
      <Show
        when={precompiled()}
        fallback={
          <canvas
            ref={(el) => (canvas = el)}
            class="absolute inset-0 h-full w-full"
            style={{ "image-rendering": "pixelated" }}
          />
        }
      >
        {(src) => (
          <img
            src={src()}
            alt={props.alt}
            class="absolute inset-0 h-full w-full object-cover"
            style={{ "image-rendering": "pixelated" }}
          />
        )}
      </Show>
    </div>
  )
}
