<script module lang="ts">
  import { DitherCopyableText } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCopyableText,
    title: "Copyable text",
    studio: {
      group: "inputs",
      frame: { w: 240, h: 80 },
      controls: { value: { demo: "npm i d3-scale d3-shape clsx" }, label: {}, size: { min: 8, max: 24 } },
    },
  })
</script>

<DitherCopyableText value="npm i d3-scale d3-shape clsx tailwind-merge">copy install</DitherCopyableText>
