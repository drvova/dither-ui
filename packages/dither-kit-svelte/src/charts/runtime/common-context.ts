// Svelte's binding of the chart family's shared surface (`engine/chart-types.ts`
// holds the types): the context `<Legend>` and `<Tooltip>` read, whichever
// root they sit in. The fields are live getters over the root's state.

import { getContext, setContext } from "svelte"
import type { CommonChart } from "@dither-ui/kit/engine/chart-types.ts"

const COMMON = Symbol("dither-common-chart")

export function provideCommonChart(common: CommonChart): void {
  setContext(COMMON, common)
}

export function useCommonChart(): CommonChart {
  const ctx = getContext<CommonChart | undefined>(COMMON)
  if (!ctx) throw new Error("<Legend /> / <Tooltip /> must be used within a chart root.")
  return ctx
}
