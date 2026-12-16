<script module lang="ts">
  import { DitherPopover } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherPopover,
    title: "Popover",
    studio: {
      group: "overlays",
      frame: { w: 280, h: 180 },
      controls: { align: { demo: "start" } },
      slot: "Popover content",
      model: { prop: "open", event: "close" },
    },
  })
</script>

<script lang="ts">
  import { DitherButton } from "@dither-kit"

  let open = $state(false)
</script>

<DitherPopover {open} align="center" onClose={() => (open = false)}
  >{#snippet trigger()}<DitherButton onclick={() => (open = !open)}>Open popover</DitherButton>{/snippet}<p
    class="text-[12px] leading-relaxed text-muted-foreground"
    >Anchored to its trigger. Escape or an outside press closes it.</p
  ></DitherPopover
>
