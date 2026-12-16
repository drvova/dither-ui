<script module lang="ts">
  import { DitherKbdCombo } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherKbdCombo,
    title: "Kbd combo",
    studio: { group: "display", frame: { w: 220, h: 80 }, controls: { keys: {}, separator: {} }, slot: "" },
  })
</script>

<DitherKbdCombo keys={["⌘", "K"]} /><DitherKbdCombo keys={["Ctrl", "Shift", "P"]} separator="›" />
