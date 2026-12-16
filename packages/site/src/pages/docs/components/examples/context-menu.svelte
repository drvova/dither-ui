<script module lang="ts">
  import { DitherContextMenu } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherContextMenu,
    title: "Context menu",
    studio: {
      group: "overlays",
      frame: { w: 260, h: 140 },
      controls: { items: { kind: "list", demo: ["Copy", "Paste", "Delete"] } },
      slot: "Right-click this area",
    },
  })
</script>

<script lang="ts">
  const items = [
    { label: "Cut" },
    { label: "Copy" },
    { label: "Paste" },
    { divider: true },
    { label: "Delete", danger: true },
  ]
  let last = $state("none")
</script>

<div class="flex flex-col items-center gap-3">
  <DitherContextMenu {items} onSelect={(label) => (last = label)}
    ><div
      class="flex h-32 w-64 items-center justify-center rounded-lg border border-dashed border-border text-[12px] text-muted-foreground select-none"
    >
      right-click me
    </div></DitherContextMenu
  >
  <p class="text-[12px] text-muted-foreground">last action: {last}</p>
</div>
