<script module lang="ts">
  import { DitherAlertDialog } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherAlertDialog,
    title: "Alert dialog",
    studio: {
      group: "overlays",
      frame: { w: 300, h: 150 },
      controls: {
        title: { demo: "Delete item?" },
        description: { demo: "This action cannot be undone." },
        confirmLabel: {},
        cancelLabel: {},
        danger: {},
      },
      model: { prop: "open", event: "cancel" },
    },
  })
</script>

<script lang="ts">
  import { DitherButton } from "@dither-kit"

  let open = $state(false)
  let lastChoice = $state("nothing yet")
</script>

<div class="flex flex-col items-center gap-4">
  <DitherButton color="red" onclick={() => (open = true)}>Delete artboard…</DitherButton>
  <p class="text-[12px] text-muted-foreground">Last choice: {lastChoice}</p>
  <DitherAlertDialog
    {open}
    danger
    title="Delete artboard?"
    description="This removes the artboard and its layers. There is no undo across sessions."
    confirmLabel="Delete"
    onConfirm={() => ((open = false), (lastChoice = "confirmed"))}
    onCancel={() => ((open = false), (lastChoice = "cancelled"))}
  />
</div>
