<script module lang="ts">
  import { DitherToaster } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherToaster,
    title: "Toaster",
    studio: {
      group: "overlays",
      frame: { w: 260, h: 130 },
      story: { color: { kind: "color", demo: "blue" }, message: { kind: "text", demo: "Saved to project" } },
      controls: {},
    },
  })
</script>

<script lang="ts">
  import { DitherButton, toast } from "@dither-kit"
</script>

<DitherToaster /><DitherButton color="green" onclick={() => toast("Saved", { color: "green" })}>Save</DitherButton
><DitherButton color="red" onclick={() => toast("Export failed", { color: "red" })}>Export</DitherButton>
