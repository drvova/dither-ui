<!-- A named group of checkboxes, one an option, holding the values checked. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Checkbox from "./Checkbox.svelte"
  import type { DitherCheckboxGroupProps } from "./props"

  let {
    options,
    modelValue,
    onUpdateModelValue,
    color = "blue",
    label,
    class: className,
  }: DitherCheckboxGroupProps = $props()

  function toggle(value: string, on: boolean) {
    onUpdateModelValue?.(on ? [...modelValue, value] : modelValue.filter((v) => v !== value))
  }
</script>

<div role="group" aria-label={label} class={cn("grid gap-3", className)}>
  {#each options as o (o)}<Checkbox
      modelValue={modelValue.includes(o.value)}
      {color}
      disabled={o.disabled}
      onUpdateModelValue={(on) => toggle(o.value, on)}>{o.label}</Checkbox
    >{/each}
</div>
