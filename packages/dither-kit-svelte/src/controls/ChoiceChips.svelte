<!-- Chip-style choice group: the chip is the LABEL of a real radio (or
  checkbox when `multiple`), so native keyboard semantics and focus come for
  free — no roving tabindex to get wrong; the radios share one name, so the
  arrows move between them and the group is one Tab stop. `value` is a
  string for single and a string array for multiple. `label` names the
  group: shown on its own line over the chips and tied to it. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ChoiceChipsProps } from "./props"

  let {
    label,
    options = [],
    modelValue,
    value,
    multiple,
    disabled = false,
    class: className,
    onUpdateModelValue,
  }: ChoiceChipsProps = $props()

  const uid = $props.id()
  const base = `dk-chips-${uid}`

  const current = $derived(modelValue ?? value)
  const selected = $derived.by(() => {
    const c = current
    return multiple ? (Array.isArray(c) ? c : []) : typeof c === "string" ? c : ""
  })

  function isChecked(option: string): boolean {
    const s = selected
    return Array.isArray(s) ? s.includes(option) : s === option
  }

  function onChange(option: string, checked: boolean) {
    const s = selected
    if (Array.isArray(s)) {
      const set = new Set(s)
      if (checked) set.add(option)
      else set.delete(option)
      onUpdateModelValue?.([...set])
    } else {
      onUpdateModelValue?.(option)
    }
  }
</script>

<div
  role="group"
  aria-labelledby={label ? `${base}-label` : undefined}
  class={cn("flex flex-wrap gap-1.5", className)}
  aria-disabled={disabled || undefined}
>
  {#if label}<span id={`${base}-label`} class="basis-full text-[12px] font-medium text-foreground/90">
      {label}
    </span>{/if}{#each options as option (option)}<label
      class={cn(
        "cursor-pointer select-none rounded-full border px-3 py-1.5 text-[12px] transition-colors motion-reduce:transition-none",
        isChecked(option)
          ? "border-accent/70 bg-accent/15 text-foreground"
          : "border-border/70 text-muted-foreground hover:border-foreground/30 hover:text-foreground",
        disabled && "pointer-events-none opacity-40",
      )}
      ><input
        class="sr-only"
        type={multiple ? "checkbox" : "radio"}
        name={`${base}-choice`}
        value={option}
        checked={isChecked(option)}
        {disabled}
        onchange={(e) => onChange(option, e.currentTarget.checked)}
      />{option}</label
    >{/each}
</div>
