<script module lang="ts">
  import { DitherImg } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherImg,
    title: "Image",
    studio: {
      group: "display",
      frame: { w: 240, h: 140 },
      controls: { src: { demo: "/faces.webp", kind: "url" }, alt: { demo: "Portrait" }, loading: {} },
    },
  })
</script>

<script lang="ts">
  let props: { src?: string } = $props()

  // loading contract built in; alt is required
</script>

<DitherImg
  class="h-40 w-full rounded-md object-cover"
  src={props.src ?? "/sprites.webp"}
  alt="The dither-ui sprite sheet"
/>
