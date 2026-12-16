<!-- Code to read, with its copy key. -->
<script lang="ts">
  import { copyText } from "@dither-ui/kit/engine"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { play } from "@/shared/lib/sound"
  import type { CodeBlockProps } from "./props"

  let { code, class: className, ...rest }: CodeBlockProps = $props()
  let copied = $state(false)
  async function copy() {
    copied = await copyText(code)
    if (copied) play("copy")
    if (copied) setTimeout(() => (copied = false), 1400)
  }
</script>

<!-- Right gutter reserved under the chip (pr on the pre) plus this fade:
  horizontal overflow on phones had zero affordance — lines just ran off the
  screen under a translucent chip. On phones the chip also takes its own
  band over the first line (pt on the pre). -->
<div
  {...rest}
  class={cn(
    "relative rounded-lg border border-transparent bg-background/60 shadow-[0_0_0_1px_rgba(255,255,255,0.07)]",
    className,
  )}
><div
    class="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-lg bg-gradient-to-l from-background to-transparent"
    aria-hidden="true"
  ></div><button
    type="button"
    class="absolute right-2 top-2 z-10 rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
    onclick={copy}>{copied ? "copied" : "copy"}</button
  ><pre
    class="overflow-x-auto touch-pan-x p-4 pt-11 pr-16 font-mono text-[12px] leading-relaxed text-foreground sm:pt-4"><code
      >{code}</code
    ></pre></div>
