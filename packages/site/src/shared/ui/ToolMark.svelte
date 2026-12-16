<!-- A tool's mark (marks.ts) in currentColor, the sprite's (`sprite.ts`), so
  no page carries its paths. Always decorative: the tool's name is the text
  beside it. Imported by path, like every shared part, so a page carries
  only the parts it shows. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { markSymbol, spriteRef } from "@/shared/ui/sprite"
  import type { ToolMarkProps } from "./props"
  import "./ToolMark.css"

  let { id, size = 14, class: className, ...rest }: ToolMarkProps = $props()
</script>

<svg
  {...rest}
  width={size}
  height={size}
  fill="currentColor"
  aria-hidden="true"
  focusable="false"
  class={cn("tool-mark-scope tool-mark", className)}><use href={spriteRef(markSymbol(id))} /></svg>
