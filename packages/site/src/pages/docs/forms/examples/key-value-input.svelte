<script module lang="ts">
  import { DitherKeyValueInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherKeyValueInput,
    title: "Key/value input",
    studio: {
      group: "inputs",
      frame: { w: 360, h: 130 },
      controls: { disabled: {} },
      model: { demo: [{ key: "Content-Type", value: "application/json" }] },
    },
  })
</script>

<script lang="ts">
  let headers = $state([
    { key: "Content-Type", value: "application/json" },
    { key: "X-Client", value: "dither-ui" },
  ])
</script>

<DitherKeyValueInput modelValue={headers} onUpdateModelValue={(v) => (headers = v)} />
