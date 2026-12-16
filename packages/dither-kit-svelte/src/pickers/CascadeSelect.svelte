<!-- Dependent cascade pickers: a path of native selects where each level's
  options come from the tree under the current path. Changing a parent
  truncates the deeper segments; the model is the chosen path. -->
<script lang="ts">
  import { cascadeDepth, cascadeLevel, cascadePick } from "@dither-ui/kit/engine/pick.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CascadeSelectProps } from "./props"

  let {
    tree = [],
    value,
    placeholders = [],
    disabled = false,
    class: className,
    onUpdateModelValue,
  }: CascadeSelectProps = $props()

  // svelte-ignore state_referenced_locally
  let path = $state<string[]>([...(value ?? [])])
  // A new value given replaces the path.
  // svelte-ignore state_referenced_locally
  let lastValue = value
  $effect.pre(() => {
    if (value === lastValue) return
    lastValue = value
    path = [...(value ?? [])]
  })

  const activeDepth = $derived(cascadeDepth(tree, path))
  /** The levels on show, counted from one as the labels count them. */
  const depths = $derived(Array.from({ length: activeDepth }, (_, i) => i + 1))

  function onChange(depth: number, chosen: string) {
    const next = cascadePick(path, depth, chosen)
    path = next
    onUpdateModelValue?.(next)
  }

  const rootClass = $derived.by(() => {
    const extra = cn(className)
    return extra ? `flex flex-wrap items-center gap-2 ${extra}` : "flex flex-wrap items-center gap-2"
  })
</script>

<div class={rootClass}
  >{#each depths as depth (depth)}<select
      value={path[depth - 1] ?? ""}
      {disabled}
      aria-label={placeholders[depth - 1] ?? `Level ${depth}`}
      class="min-h-10 rounded-md border border-border bg-background/60 px-3 py-2 font-mono text-[13px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-placeholder hover:border-foreground/25 focus-visible:border-ring disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none"
      onchange={(e) => onChange(depth - 1, e.currentTarget.value)}
      ><option value="" disabled
        >{placeholders[depth - 1] ?? `Level ${depth}`}</option
      >{#each cascadeLevel(tree, path, depth - 1) as node (node.value)}<option
          value={node.value}>{node.value}</option
        >{/each}</select
    >{#if depth < activeDepth}<span aria-hidden="true" class="text-muted-foreground">/</span>{/if}{/each}</div
>
