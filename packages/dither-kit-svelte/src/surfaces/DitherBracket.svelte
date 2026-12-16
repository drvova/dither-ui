<!-- Knockout bracket — columns of matches with connector rails between
  rounds. Winners carry the accent; when interactive, clicking a side
  reports the pick and the consumer advances the data. -->
<script lang="ts">
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { BracketMatch, DitherBracketProps } from "./props"

  let { rounds, color = "green", interactive = false, class: className, onPick }: DitherBracketProps = $props()

  const accent = $derived(cssColor(color))

  const sideClass = (m: BracketMatch, side: "a" | "b") => [
    "flex h-7 min-w-0 items-center gap-2 px-2.5 text-left text-[11px] transition-colors",
    m.winner === side ? "text-foreground" : m.winner ? "text-muted-foreground line-through" : "text-muted-foreground",
    interactive && !m.winner && "cursor-pointer hover:bg-card/60 hover:text-foreground",
  ]
</script>

{#snippet side(m: BracketMatch, r: number, i: number, which: "a" | "b")}
  {@const open = interactive && !m.winner}
  <!-- Only a side still open is a button, and only a button is clicked. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <svelte:element
    this={open ? "button" : "div"}
    type={open ? "button" : undefined}
    class={cn(sideClass(m, which), "w-full", which === "a" && "border-b border-border/40", CONTROL_BUTTON)}
    onclick={() => open && onPick?.(r, i, which)}
  >
    <span
      aria-hidden="true"
      class="size-1.5 shrink-0 rounded-[1px]"
      style:background={m.winner === which ? accent : "var(--border)"}
    ></span><span class="min-w-0 flex-1 truncate">{m[which]}</span>{#if m.winner === which}<span class="sr-only"
        >winner</span
      >{/if}
  </svelte:element>
{/snippet}

<div
  class={cn("flex items-stretch gap-6 overflow-x-auto font-mono", className)}
  role="group"
  aria-label="Tournament bracket"
>
  {#each rounds as round, r (r)}<div class="flex min-w-36 flex-col justify-around gap-3">
      {#each round as m, i (i)}<div class="relative">
          <div class="overflow-hidden rounded-md border border-border/60 bg-background/60">
            {@render side(m, r, i, "a")}{@render side(m, r, i, "b")}
          </div>{#if r < rounds.length - 1}<span aria-hidden="true" class="absolute top-1/2 -right-6 h-px w-6 bg-border/60"
            ></span>{/if}
        </div>{/each}
    </div>{/each}
</div>
