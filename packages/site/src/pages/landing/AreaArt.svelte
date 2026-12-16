<!-- The bento's area chart: one seed sets every fill; a new seed is a new
  chart, so every fill prints in again. A part of its own (`parts.ts`):
  the charts come as the card nears. -->
<script lang="ts" module>
  import type { DitherColor } from "@dither-ui/kit"

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const REVENUE = [42, 51, 48, 63, 71, 68, 79, 86, 82, 94, 102, 118]
  const EXPENSES = [31, 34, 33, 39, 44, 47, 46, 52, 55, 58, 61, 67]
  const ROWS = MONTHS.map((month, i) => ({ month, revenue: REVENUE[i], expenses: EXPENSES[i] }))
  const CONFIG = {
    revenue: { label: "Revenue", color: "blue" as DitherColor },
    expenses: { label: "Expenses", color: "grey" as DitherColor },
  }
</script>

<script lang="ts">
  import { Area, AreaChart, XAxis } from "@dither-ui/kit"

  let { seed }: { seed: number } = $props()
</script>

{#key seed}<AreaChart data={ROWS} config={CONFIG} {seed} sparkles={false} class="area-chart"
    ><XAxis dataKey="month" maxTicks={6} /><Area dataKey="expenses" variant={seed + 1} /><Area
      dataKey="revenue"
      variant={seed}
    /></AreaChart
  >{/key}
