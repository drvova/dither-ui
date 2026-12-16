<!-- Progress through numbered steps: done steps ticked, the current one
  ringed, dithered rules between them. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import DitherSeparator from "./DitherSeparator.svelte"
  import type { DitherStepperProps } from "./props"

  let { steps, current, class: className }: DitherStepperProps = $props()

  const stateOf = (i: number) => (i < current ? "done" : i === current ? "active" : "todo")
</script>

<ol class={cn("flex items-start", className)} role="list" aria-label="Progress">
  {#each steps as s, i (i)}
    <li class="flex flex-1 flex-col items-center" aria-current={i === current ? "step" : undefined}>
      <div class="flex w-full items-center">
        {#if i > 0}<DitherSeparator class={stateOf(i) === "todo" ? "flex-1 opacity-30" : "flex-1"} />{:else}<span
            class="flex-1"
          ></span>{/if}<span
          class={cn(
            "inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] tabular-nums transition-colors",
            stateOf(i) === "done" && "border-foreground/30 bg-foreground/10 text-foreground",
            stateOf(i) === "active" && "border-foreground bg-background text-foreground",
            stateOf(i) === "todo" && "border-border text-muted-foreground",
          )}
          >{#if stateOf(i) === "done"}<svg
              viewBox="0 0 24 24"
              class="size-3.5"
              fill="none"
              stroke="currentColor"
              stroke-width="3"><path d="M5 12l5 5L20 7" /></svg
            >{:else}{i + 1}{/if}</span
        >{#if i < steps.length - 1}<DitherSeparator
            class={cn(
              "flex-1",
              ((stateOf(i + 1) === "todo" && stateOf(i) !== "active") || stateOf(i) === "todo") && "opacity-30",
            )}
          />{:else}<span class="flex-1"></span>{/if}
      </div><span
        class={cn("mt-2 text-center text-[12px]", i === current ? "text-foreground" : "text-muted-foreground")}
        >{s.label}</span
      >{#if s.hint}<span class="text-center text-[11px] text-muted-foreground">{s.hint}</span>{/if}
    </li>
  {/each}
</ol>
