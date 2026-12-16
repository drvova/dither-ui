<!-- A series' markers (`Dot`, `ActiveDot`) under their series: the root
  renders a series' content in its own front layer, so the content carries
  the series to the markers in it. -->
<script lang="ts">
  import type { Snippet } from "svelte"
  import type { SeriesContextValue } from "@dither-ui/kit/engine/chart-types.ts"
  import { provideSeries } from "./series-context"

  let { series, children }: { series: SeriesContextValue; children?: Snippet } = $props()

  // svelte-ignore state_referenced_locally
  provideSeries(series)
</script>

{@render children?.()}
