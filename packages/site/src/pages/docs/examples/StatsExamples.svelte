<script module lang="ts">
  import DemoCard from "../DemoCard.svelte"
  import DocSection from "../DocSection.svelte"
  import StatsCardsExample from "./examples/stats-cards.svelte"
  import statsCardsCode from "./examples/stats-cards.svelte?raw"
  import StatsChartsExample from "./examples/stats-charts.svelte"
  import statsChartsCode from "./examples/stats-charts.svelte?raw"
</script>

<!-- Stat cards --><DocSection id="stats-cards"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >The classic KPI grid: label, corner glyph, a big tabular number, and a signed delta that knows churn falling is
    good news. The period picker swaps the whole dataset live.</p
  ><DemoCard code={statsCardsCode}><StatsCardsExample /></DemoCard></DocSection
><!-- Stats with charts --><DocSection id="stats-charts"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >Numbers with their shape: sparkline cards for trends, a meter card for progress toward a goal. Twelve points is
    plenty; the dither does the rest.</p
  ><DemoCard code={statsChartsCode}><StatsChartsExample /></DemoCard></DocSection
>
