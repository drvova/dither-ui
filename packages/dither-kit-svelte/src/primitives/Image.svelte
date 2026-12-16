<!-- Plain image primitive with the modern loading contract built in:
  `loading="lazy"`, `decoding="async"`, and a required `alt` (empty string is
  the explicit decorative choice). width/height and anything else fall
  through to the img untouched. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ImageProps } from "./props"

  let { src, alt, loading = "lazy", decoding = "async", class: className, ...rest }: ImageProps = $props()
</script>

<img {...rest} {src} {alt} {loading} {decoding} class={cn("", className)} />
