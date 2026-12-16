// Which of a chart root's layers a composed part renders in. A chart root
// stacks its layers in one `<svg>`: back chrome (grid) behind the family's
// print, the print, front chrome (axes, series, dots), then the DOM legend
// and tooltip after it. A part is made once, where it is composed, and
// hands the root its content, a snippet, for the layer it belongs in; the
// root renders each layer's snippets in the order the parts were made, into
// an `<svg>` it makes afresh to replay its entrance (the Solid layer sorts
// its rendered children by a token: `runtime/chart-layer.tsx`).

import { getContext, onDestroy, setContext, type Snippet } from "svelte"

export type ChartLayer = "back" | "front" | "dom"

type Entry = { layer: ChartLayer; node: Snippet }

const LAYERS = Symbol("dither-chart-layers")

type Registry = { add(entry: Entry): () => void }

/** The root's layers: what its parts handed it, by layer. */
export function provideLayers(): Record<ChartLayer, Entry[]> {
  let entries = $state.raw<Entry[]>([])
  setContext<Registry>(LAYERS, {
    add(entry) {
      entries = [...entries, entry]
      return () => {
        entries = entries.filter((e) => e !== entry)
      }
    },
  })
  const of = (layer: ChartLayer) => entries.filter((e) => e.layer === layer)
  const back = $derived(of("back"))
  const front = $derived(of("front"))
  const dom = $derived(of("dom"))
  return {
    get back() {
      return back
    },
    get front() {
      return front
    },
    get dom() {
      return dom
    },
  }
}

/** Hands `node` to the root's `layer` while the calling part is mounted. */
export function chartLayer(layer: ChartLayer, node: Snippet): void {
  const registry = getContext<Registry | undefined>(LAYERS)
  if (!registry) throw new Error("Chart parts must be used within a chart root (e.g. <AreaChart />).")
  onDestroy(registry.add({ layer, node }))
}
