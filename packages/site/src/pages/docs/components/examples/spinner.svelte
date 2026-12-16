<script module lang="ts">
  import { DitherSpinner } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherSpinner,
    title: "Spinner",
    studio: {
      group: "display",
      frame: { w: 120, h: 90 },
      controls: { color: {}, size: { demo: 24, min: 8, max: 96 } },
    },
  })
</script>

<script lang="ts">
  import { DitherButton } from "@dither-kit"

  const colors = ["blue", "green", "purple", "orange", "pink", "red"] as const
  let seeds = $state([3, 17, 42, 128, 777, 2024])
  const reroll = () => (seeds = seeds.map(() => Math.floor(Math.random() * 100000)))
</script>

<div class="grid gap-6">
  <!-- default: a clean rotating arc -->
  <div class="flex items-center justify-center gap-6">
    <DitherSpinner size={16} />
    <DitherSpinner size={20} />
    <DitherSpinner size={28} />
    <span class="text-[11px] text-muted-foreground">default arc</span>
    <DitherSpinner renderMode="static" />
    <span class="text-[11px] text-muted-foreground">drawn once</span>
  </div>
  <div class="flex flex-wrap items-center justify-center gap-6">
    <!-- by place: a roll reseeds each spinner where it stands -->
    {#each seeds as sd, i (i)}
      <DitherSpinner seed={sd} size={32} color={colors[i % 6]} />
    {/each}
  </div>
  <div class="flex justify-center">
    <DitherButton color="blue" variant="gradient" onclick={reroll}>Roll new spinners</DitherButton>
  </div>
</div>
