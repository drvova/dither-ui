// Tracks an element's CSS pixel size via ResizeObserver, Svelte's binding of
// the Solid layer's `useChartDimensions`. Uses the observer's `contentRect`
// rather than `getBoundingClientRect()` so a parent transform morph cannot
// trick the chart into measuring a scaled size and locking its print to it.
// `unmeasured` until a size is measured (a server render, a box not laid
// out yet), so a chart prints before any script runs and its `<svg>` scales
// that print into the box.

import { onMount } from "svelte"
import type { Dimensions } from "@dither-ui/kit/engine/chart-types.ts"

export function useChartDimensions(el: () => HTMLElement | null | undefined, unmeasured: Dimensions): () => Dimensions {
  let measured = $state<Dimensions>({ width: 0, height: 0 })
  const size = $derived(measured.width > 0 && measured.height > 0 ? measured : unmeasured)

  const update = (width: number, height: number) => {
    const nextWidth = Math.max(0, Math.round(width))
    const nextHeight = Math.max(0, Math.round(height))
    if (measured.width === nextWidth && measured.height === nextHeight) return
    measured = { width: nextWidth, height: nextHeight }
  }
  const measureNode = () => {
    const node = el()
    if (node) update(node.clientWidth, node.clientHeight)
  }

  onMount(() => {
    const node = el()
    if (!node) return
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) update(entry.contentRect.width, entry.contentRect.height)
      else measureNode()
    })
    ro.observe(node)
    const fallback = window.setTimeout(() => {
      if (!measured.width && !measured.height) measureNode()
    }, 0)
    return () => {
      clearTimeout(fallback)
      ro.disconnect()
    }
  })

  return () => size
}
