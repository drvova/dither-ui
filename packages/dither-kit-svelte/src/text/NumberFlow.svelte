<!-- Odometer for live values — each digit rides a 0-9 column that rolls to the
  new figure whenever `value` changes. Separators stay put. Reduced motion
  snaps columns without the roll. -->
<script lang="ts" module>
  const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]
</script>

<script lang="ts">
  import { formatFixed } from "@dither-ui/kit/engine/format-number.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { NumberFlowProps } from "./props"

  let { value, decimals = 0, duration, class: className }: NumberFlowProps = $props()

  const chars = $derived(formatFixed(value, decimals).split(""))
</script>

<!-- Columns are kept by place, and all made anew when the figure changes
  length. -->
<span class={cn("inline-flex tabular-nums", className)} aria-live="polite"
  ><span class="sr-only">{chars.join("")}</span
  >{#key chars.length}{#each chars as c, i (i)}{#if /\d/.test(c)}<span
          aria-hidden="true"
          class="inline-block h-[1em] overflow-hidden"
          ><span
            class="grid transition-transform ease-[var(--ease-pill)] duration-[var(--duration-pill)] motion-reduce:transition-none"
            style:transform={`translateY(-${Number(c)}em)`}
            style:transition-duration={duration === undefined ? undefined : `${duration}ms`}
            >{#each DIGITS as d (d)}<span class="h-[1em] leading-none">{d}</span>{/each}</span
          ></span
        >{:else}<span aria-hidden="true" class="leading-none">{c}</span>{/if}{/each}{/key}</span
>
