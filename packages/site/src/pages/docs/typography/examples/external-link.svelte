<script module lang="ts">
  import { DitherExternalLink } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherExternalLink,
    title: "External link",
    studio: {
      group: "display",
      frame: { w: 240, h: 80 },
      controls: { href: { kind: "url" }, iconSize: { min: 8, max: 20 } },
    },
  })
</script>

<DitherExternalLink href="https://svelte.dev/docs">Svelte docs</DitherExternalLink>
