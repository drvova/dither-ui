<script module lang="ts">
  import { DitherInputGroup } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherInputGroup,
    title: "Input group",
    studio: { group: "inputs", frame: { w: 320, h: 90 }, controls: {}, slot: "value" },
  })
</script>

<script lang="ts">
  import { DitherInput } from "@dither-kit"

  let host = $state("dither-ui.com")
</script>

<DitherInputGroup
  >{#snippet prefix()}https://{/snippet}{#snippet suffix()}/docs{/snippet}<DitherInput
    modelValue={host}
    onUpdateModelValue={(v) => (host = v)}
    aria-label="Site address"
    class="min-h-8 border-0 bg-transparent px-0 py-1 shadow-none hover:border-0 focus-visible:ring-0"
  /></DitherInputGroup
>
