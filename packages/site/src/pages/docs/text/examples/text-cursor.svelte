<script module lang="ts">
  import { DitherTextCursor } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherTextCursor,
    title: "Text cursor",
    studio: { group: "display", frame: { w: 280, h: 160 }, controls: { text: {} } },
  })
</script>

<div class="h-40 w-full text-xl"><DitherTextCursor text="dither" /></div>
