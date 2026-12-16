<script module lang="ts">
  import { DitherLanguageSelect } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherLanguageSelect,
    title: "Language select",
    studio: {
      group: "inputs",
      frame: { w: 260, h: 90 },
      controls: { includeDefault: { demo: false }, defaultLabel: {}, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let locale = $state("ja")
</script>

<DitherLanguageSelect modelValue={locale} onUpdateModelValue={(v) => (locale = v)} includeDefault />
