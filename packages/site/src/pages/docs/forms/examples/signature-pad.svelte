<script module lang="ts">
  import { DitherSignaturePad } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherSignaturePad,
    title: "Signature pad",
    studio: {
      group: "inputs",
      frame: { w: 440, h: 230 },
      controls: { width: { min: 200, max: 800 }, height: { demo: 160, min: 80, max: 400 }, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let signature = $state("")
</script>

<DitherSignaturePad height={140} onChange={(v) => (signature = v)} /><p class="mt-2 text-[12px] text-muted-foreground"
  >{#if signature}{"Signed"}{:else}{"Sign above"}{/if}</p
>
