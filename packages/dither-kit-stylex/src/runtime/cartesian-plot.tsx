// Generated from @dither-ui/kit/solid/runtime/cartesian-plot.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
// Solid's binding of the area and line chart's print: the fill as SVG (paths or a cell
// PNG, `engine/chart-svg.ts`), the live edge's sparkles over it, and a mark per
// data index that shows its crosshair and its values under the pointer.

import { createMemo, onMount, Show } from "solid-js"
import {
  blankPrint,
  cartesianSurfaces,
  paintCartesian,
  printMarkup,
  sparklesAt,
  sparklesMarkup,
} from "@dither-ui/kit/engine/chart-svg.ts"
import { backingSize, glyphFromSeed, prefersReducedMotion, revealFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
import { chartEdge, chartEdgeKey, chartMarks, chartStars, chartTwinkle } from "@dither-ui/kit/engine/chart-marks.ts"
import { useChart } from "@dither-ui/kit/solid/runtime/chart-context.ts"
import { Cells, PlotFrame, Print } from "./chart-plot"

/**
 * The area and line chart's print. Each series is reduced to a `[top,
 * floor]` band per backing column: areas fill from their value line down to
 * their floor; lines fill only a thin glow band hugging the line.
 */
export function CartesianPlot() {
  const ctx = useChart()
  const backing = createMemo(() => backingSize(ctx.plot.width, ctx.plot.height, ctx.cell))
  const surfaces = createMemo(() => cartesianSurfaces(ctx, backing().cols, backing().rows))
  const inks = createMemo(() => {
    const { cols, rows } = backing()
    const { frame } = blankPrint(cols, rows)
    paintCartesian(frame, ctx, surfaces())
    return printMarkup(frame)[0]
  })

  // The live edge: a dedicated `effect` seed pins its motion, else the
  // master seed, else the still default; its glyph from the same key.
  const edgeKey = () => chartEdgeKey(ctx)
  const stars = createMemo(() => chartStars(ctx, backing().cols))
  const edge = createMemo(() => chartEdge(ctx))
  const sparkles = createMemo(() => {
    if (!ctx.sparkles) return []
    const s = edgeKey()
    const glyph = s !== undefined ? glyphFromSeed(s) : [{ dx: 0, dy: 0, a: 1 }]
    return sparklesAt(ctx, surfaces(), stars(), edge(), glyph, backing().cols, backing().rows)
  })
  const twinkle = createMemo(() => chartTwinkle(ctx, edge()))

  const reverse = createMemo(() => ctx.seed !== undefined && revealFromSeed(ctx.seed).reverse)
  onMount(() => {
    if (!ctx.animate || prefersReducedMotion()) ctx.markEntranceDone()
  })

  // A mark a data index: its column of the plot, its crosshair, its values.
  const marks = createMemo(() => ctx.interactive || ctx.markerIndex !== null)
  const marksMarkup = createMemo(() => chartMarks(ctx, surfaces(), backing().cols, backing().rows))

  return (
    <PlotFrame
      chart={ctx}
      marks={
        <Show when={marks()}>
          <g innerHTML={marksMarkup()} />
        </Show>
      }
    >
      <g
        class="dk-chart-sweep"
        data-reverse={reverse() ? "" : undefined}
        onAnimationEnd={(e) => e.target === e.currentTarget && ctx.markEntranceDone()}
      >
        <g class="dk-chart-fill">
          <Cells plot={ctx.plot} cols={backing().cols} rows={backing().rows}>
            <Print markup={inks()} />
          </Cells>
        </g>
        <Show when={sparkles().length > 0}>
          <Cells plot={ctx.plot} cols={backing().cols} rows={backing().rows}>
            <g
              style={{
                "--dk-twinkle": `${Math.round(twinkle().half)}ms`,
                "--dk-twinkle-low": twinkle().low.toFixed(3),
              }}
              innerHTML={sparklesMarkup(sparkles(), twinkle().half)}
            />
          </Cells>
        </Show>
      </g>
    </PlotFrame>
  )
}
