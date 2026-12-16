<!-- The brand mark: the 7x7 dithered diamond, ember core, `size` px square,
  the sprite's (`sprite.ts`); given `cells`, another mark on the same grid
  in the same hand (the close mark), its inks drawn as a path each.
  Decorative: its link or its place names it. -->
<script lang="ts">
  import { runPaths } from "@/shared/ui/cells"
  import { BRAND_SYMBOL, spriteRef } from "@/shared/ui/sprite"
  import type { BrandMarkProps } from "./props"

  let { size, cells, ...rest }: BrandMarkProps = $props()

  const EMBER = "var(--signal, var(--swatch-orange))"
  const paths = $derived(cells ? runPaths(cells, (c) => (c.core ? "core" : "ink")) : null)
</script>

<svg
  {...rest}
  viewBox="0 0 7 7"
  width={size}
  height={size}
  aria-hidden="true"
  focusable="false"
  shape-rendering="crispEdges"
>{#if paths}{#each paths as p, i (i)}<path d={p.d} fill={p.paint === "core" ? EMBER : "currentColor"} />{/each}{:else}<use
      href={spriteRef(BRAND_SYMBOL)}
    />{/if}</svg>
