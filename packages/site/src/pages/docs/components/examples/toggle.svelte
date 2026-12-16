<script module lang="ts">
  import { DitherToggle } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherToggle,
    title: "Toggle",
    studio: { group: "inputs", frame: { w: 160, h: 80 }, slot: "Bold", controls: { color: {}, disabled: {} } },
  })
</script>

<script lang="ts">
  let bloomOn = $state(true)
</script>

<div class="mx-auto max-w-sm text-center"
  ><DitherToggle modelValue={bloomOn} onUpdateModelValue={(v) => (bloomOn = v)}>bloom</DitherToggle><p
    class="mt-4 font-mono text-[11px] text-muted-foreground">bloom: {String(bloomOn)}</p
  ></div
>
