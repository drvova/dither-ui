<script module lang="ts">
  import { DitherListBox } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherListBox,
    title: "List box",
    studio: {
      group: "inputs",
      frame: { w: 260, h: 160 },
      controls: { options: { demo: ["Kyoto", "Seoul", "Taipei"] }, disabled: {} },
      model: { prop: "value" },
    },
  })
</script>

<script lang="ts">
  let city = $state("Seoul")
</script>

<DitherListBox
  value={city}
  onUpdateModelValue={(next) => (city = next)}
  options={["Kyoto", "Seoul", "Taipei", "Osaka", "Busan"]}
  aria-label="City"
/>
