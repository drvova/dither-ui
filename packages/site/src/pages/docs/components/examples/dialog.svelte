<script module lang="ts">
  import { DitherDialog } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherDialog,
    title: "Dialog",
    studio: {
      group: "overlays",
      frame: { w: 300, h: 150 },
      controls: { title: { demo: "Dialog title" } },
      slot: "Dialog content",
      model: { prop: "open", event: "close" },
    },
  })
</script>

<script lang="ts">
  import { DitherButton } from "@dither-kit"

  let open = $state(false)
</script>

<DitherButton onclick={() => (open = true)}>Open dialog</DitherButton><DitherDialog
  {open}
  title="Confirm"
  description="Ship the dithered build to production?"
  onClose={() => (open = false)}
  >{#snippet footer()}<DitherButton color="green" onclick={() => (open = false)}>Confirm</DitherButton>{/snippet}<p
    class="text-[13px] text-muted-foreground">Review the release before continuing.</p
  ></DitherDialog
>
