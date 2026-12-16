<script module lang="ts">
  import { DitherMenubar } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherMenubar,
    title: "Menubar",
    studio: {
      group: "overlays",
      frame: { w: 360, h: 100 },
      controls: { menus: { kind: "list", demo: ["File", "Edit", "View"] } },
    },
  })
</script>

<script lang="ts">
  const menus = [
    { label: "File", items: [{ label: "New" }, { label: "Open" }, { label: "Save" }] },
    { label: "Edit", items: [{ label: "Undo" }, { label: "Redo" }, { label: "Find" }] },
    { label: "View", items: [{ label: "Zoom in" }, { label: "Zoom out" }] },
  ]
  let last = $state("none")
</script>

<div class="flex flex-col items-center gap-3">
  <DitherMenubar {menus} onSelect={(m, i) => (last = `${m} → ${i}`)} />
  <p class="text-[12px] text-muted-foreground">last action: {last}</p>
</div>
