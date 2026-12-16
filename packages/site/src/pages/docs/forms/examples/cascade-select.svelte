<script module lang="ts">
  import { DitherCascadeSelect } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCascadeSelect,
    title: "Cascade select",
    studio: { group: "inputs", frame: { w: 360, h: 90 }, controls: { disabled: {} }, model: { prop: "value" } },
  })
</script>

<script lang="ts">
  const TREE = [
    {
      value: "Japan",
      children: [
        { value: "Kansai", children: [{ value: "Kyoto" }, { value: "Osaka" }] },
        { value: "Kanto", children: [{ value: "Tokyo" }, { value: "Yokohama" }] },
      ],
    },
    { value: "Korea", children: [{ value: "Seoul Region", children: [{ value: "Seoul" }, { value: "Incheon" }] }] },
  ]
  let region = $state(["Japan", "Kansai"])
</script>

<DitherCascadeSelect
  value={region}
  onUpdateModelValue={(next) => (region = next)}
  tree={TREE}
  placeholders={["Country", "Region", "City"]}
/>
