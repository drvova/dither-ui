<script module lang="ts">
  import { DitherOverline } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherOverline,
    title: "Overline",
    studio: { group: "display", frame: { w: 240, h: 80 }, controls: { tone: {} } },
  })
</script>

<script lang="ts">
  import { DitherHeading } from "@dither-kit"
</script>

<div class="text-left"
  ><DitherOverline>Chapter 02</DitherOverline><DitherHeading class="mt-1" level="2">The renderer</DitherHeading></div
>
