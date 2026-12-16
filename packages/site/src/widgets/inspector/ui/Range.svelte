<!-- A named slider of the panel: the name in the column, the model written
  as a number as it moves, its reading (the children) beside it. -->
<script lang="ts">
  import type { Snippet } from "svelte"
  import { ROW } from "./fields"

  let {
    label,
    name,
    min,
    max,
    step,
    value,
    set,
    onInput,
    children,
  }: {
    label: string
    name: string
    min: number
    max: number
    step: number
    value: number
    set: (value: number) => void
    onInput?: () => void
    children: Snippet
  } = $props()
</script>

<label class={ROW}
  ><span class="prop-name">{label}</span><input
    type="range"
    {name}
    {min}
    {max}
    {step}
    {value}
    class="h-6 flex-1 accent-foreground"
    oninput={(e) => {
      const n = parseFloat(e.currentTarget.value)
      if (!Number.isNaN(n)) set(n)
      onInput?.()
    }}
  /><span class="w-8 tabular-nums text-foreground">{@render children()}</span></label
>
