<script module lang="ts">
  import { DitherMenu } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherMenu,
    title: "Menu",
    studio: {
      group: "overlays",
      frame: { w: 220, h: 180 },
      controls: { items: { kind: "list", demo: ["Copy", "Paste", "Delete"] } },
      slot: "Open menu",
    },
  })
</script>

<script lang="ts">
  const items = [{ label: "New" }, { label: "Duplicate" }, { divider: true }, { label: "Delete", danger: true }]
  let last = $state("none")
</script>

<div class="flex flex-col items-center gap-3">
  <DitherMenu {items} onSelect={(label) => (last = label)}>Actions</DitherMenu>
  <p class="text-[12px] text-muted-foreground">last action: {last}</p>
</div>
