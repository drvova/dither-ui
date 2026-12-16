// Generated from @dither-ui/kit/solid/DitherImage.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createEffect, createMemo, mergeProps, on, onCleanup, onMount, Show } from "solid-js"
import {
  ditherImageRuntime,
  ditherImageSettings,
  type DitherImageOptions,
  type DitherImageState,
} from "@dither-ui/kit/engine/image.ts"
import { precompiledSrc, type DitherRenderMode } from "@dither-ui/kit/engine/precompile.ts"
import { cn, type StyleProp } from "./lib"
import { useDitherMatrix } from "@dither-ui/kit/solid/runtime/screen.ts"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  canvas: { position: "absolute", inset: "0px", height: "100%", width: "100%" },
  img: { position: "absolute", inset: "0px", height: "100%", width: "100%", objectFit: "cover" },
  frame: { position: "relative", overflow: "hidden" },
})

export type DitherImageProps = DitherImageOptions & {
  /** @default undefined */
  class?: string
  xstyle?: StyleProp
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
      class={cn(styles.frame, props.xstyle, props.class)}
    >
      <Show
        when={precompiled()}
        fallback={
          <canvas
            ref={(el) => (canvas = el)}
            {...stylex.props(styles.canvas)}
            style={{ "image-rendering": "pixelated" }}
          />
        }
      >
        {(src) => (
          <img src={src()} alt={props.alt} {...stylex.props(styles.img)} style={{ "image-rendering": "pixelated" }} />
        )}
      </Show>
    </div>
  )
}
