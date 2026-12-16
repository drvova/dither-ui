// Svelte's binding of a series' surface for its markers
// (`engine/chart-types.ts` holds the type): `seed`/`dimmed` are getters so
// `<Dot>` / `<ActiveDot>` read the current selection state reactively.

import { getContext, setContext } from "svelte"
import type { SeriesContextValue } from "@dither-ui/kit/engine/chart-types.ts"

const SERIES = Symbol("dither-chart-series")

export function provideSeries(series: SeriesContextValue): void {
  setContext(SERIES, series)
}

/** Boundary guard for series-scoped markers (`<Dot>`, `<ActiveDot>`). */
export function useSeries(part: string): SeriesContextValue {
  const ctx = getContext<SeriesContextValue | undefined>(SERIES)
  if (!ctx) throw new Error(`<${part} /> must be rendered inside a series (e.g. <Area />).`)
  return ctx
}
