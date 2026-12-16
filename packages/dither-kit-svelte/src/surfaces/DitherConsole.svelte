<!-- Monospace log surface — level-tinted lines, an optional blinking caret,
  and follow mode that keeps the newest line in view. -->
<script lang="ts" module>
  import { CONSOLE_INK, type ConsoleLine } from "@dither-ui/kit/engine/console.ts"

  const NO_LINES: (string | ConsoleLine)[] = []
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherConsoleProps } from "./props"

  let {
    lines = NO_LINES,
    title = "console",
    follow = true,
    caret = true,
    class: className,
    actions,
  }: DitherConsoleProps = $props()

  let body: HTMLDivElement | undefined

  const rows = $derived<ConsoleLine[]>(lines.map((l) => (typeof l === "string" ? { text: l } : l)))

  onChange(
    () => rows.length,
    () => {
      if (follow) queueMicrotask(() => body?.scrollTo({ top: body.scrollHeight }))
    },
  )
</script>

<div class={cn("flex min-h-0 flex-col overflow-hidden rounded-lg border border-border/60 bg-background/60", className)}>
  <div class="flex h-8 shrink-0 items-center gap-2 border-b border-border/60 px-3">
    <span class="size-1.5 rounded-full bg-muted-foreground/50" aria-hidden="true"></span><span
      class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{title}</span
    >{#if actions}<span class="ml-auto flex items-center gap-1.5">{@render actions()}</span>{/if}
  </div><div
    bind:this={body}
    role="log"
    aria-live="polite"
    class="min-h-0 flex-1 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed"
  >
    {#if !rows.length}<p class="text-muted-foreground">No output yet.</p>{/if}{#each rows as l, i (i)}<p
        class="flex gap-2 whitespace-pre-wrap"
      >
        {#if l.at}<span class="shrink-0 text-muted-foreground tabular-nums">{l.at}</span>{/if}<span
          style:color={CONSOLE_INK[l.level ?? "info"]}>{l.text}</span
        >
      </p>{/each}{#if caret}<span
        aria-hidden="true"
        class="mt-0.5 inline-block h-3 w-1.5 animate-pulse bg-muted-foreground/70 motion-reduce:animate-none"
      ></span>{/if}
  </div>
</div>
