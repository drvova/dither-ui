<script module lang="ts">
  import { DitherNavMenu } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherNavMenu,
    title: "Navigation menu",
    studio: {
      group: "navigation",
      frame: { w: 360, h: 90 },
      controls: { color: {}, items: { kind: "list", demo: ["Overview", "Components", "Examples"] } },
    },
  })
</script>

<script lang="ts">
  let active = $state("Overview")
  const items = [{ label: "Overview" }, { label: "Components" }, { label: "Pricing" }, { label: "Docs" }]
</script>

<DitherNavMenu modelValue={active} onUpdateModelValue={(v) => (active = v)} {items} color="blue" /><p
  class="mt-4 text-[12px] text-muted-foreground">Viewing: {active}</p
>
