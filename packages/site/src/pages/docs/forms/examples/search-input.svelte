<script module lang="ts">
  import { DitherSearchInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherSearchInput,
    title: "Search",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 90 },
      controls: { placeholder: { demo: "Search…" }, disabled: { demo: false } },
      field: true,
    },
  })
</script>

<script lang="ts">
  let q = $state("dither")
</script>

<DitherSearchInput modelValue={q} onUpdateModelValue={(v) => (q = v)} />
