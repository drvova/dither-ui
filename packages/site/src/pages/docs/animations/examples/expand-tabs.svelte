<script module lang="ts">
  import { DitherExpandTabs } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherExpandTabs,
    title: "Expand tabs",
    studio: {
      group: "display",
      frame: { w: 320, h: 90 },
      controls: { tabs: { kind: "list", demo: ["Home", "Library", "Alerts"] }, color: {} },
    },
  })
</script>

<script lang="ts">
  let tab = $state("home")

  // only the active tab unfolds its label
</script>

<DitherExpandTabs
  modelValue={tab}
  onUpdateModelValue={(v) => (tab = v)}
  tabs={[
    { value: "home", label: "Home" },
    { value: "library", label: "Library", color: "purple" },
    { value: "alerts", label: "Alerts", color: "red" },
  ]}
/>
