<!-- Page keys with ellipsis anchors between previous and next: first,
  last, the current page and its siblings always shown. -->
<script lang="ts">
  import { pageList, turnPage } from "@dither-ui/kit/engine/navigation.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherPaginationProps } from "./props"

  let { page, onUpdatePage, total, siblings = 1, class: className }: DitherPaginationProps = $props()

  const cellBase =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-[12px] tabular-nums transition-colors"

  const pages = $derived(pageList(page, total, siblings))
  const go = (p: number) => {
    const next = turnPage(p, page, total)
    if (next !== null) onUpdatePage?.(next)
  }
</script>

<nav aria-label="Pagination" class={cn("flex items-center gap-1", className)}
  ><button
    type="button"
    class={cn(cellBase, "border-border text-muted-foreground hover:text-foreground disabled:opacity-40")}
    disabled={page <= 1}
    aria-label="Previous page"
    onclick={() => go(page - 1)}>‹</button
  >{#each pages as p, i (i)}{#if p !== "…"}<button
        type="button"
        class={cn(
          cellBase,
          p === page
            ? "border-foreground/30 bg-card text-foreground"
            : "border-border text-muted-foreground hover:text-foreground",
        )}
        aria-current={p === page ? "page" : undefined}
        aria-label={`Page ${p}`}
        onclick={() => go(p)}>{p}</button
      >{:else}<span
        aria-hidden="true"
        class="inline-flex h-8 min-w-8 items-center justify-center text-[12px] text-muted-foreground">…</span
      >{/if}{/each}<button
    type="button"
    class={cn(cellBase, "border-border text-muted-foreground hover:text-foreground disabled:opacity-40")}
    disabled={page >= total}
    aria-label="Next page"
    onclick={() => go(page + 1)}>›</button
  ></nav
>
