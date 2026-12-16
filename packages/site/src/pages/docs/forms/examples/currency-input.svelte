<script module lang="ts">
  import { DitherCurrencyInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCurrencyInput,
    title: "Currency input",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 90 },
      controls: { prefix: {}, locale: {}, placeholder: {}, invalid: { demo: false }, disabled: { demo: false } },
      field: true,
    },
    states: [{ prefix: "€", locale: "de-DE" }],
  })
</script>

<script lang="ts">
  let amount = $state("1234567.5")
</script>

<DitherCurrencyInput modelValue={amount} onUpdateModelValue={(v) => (amount = v)} prefix="$" />
