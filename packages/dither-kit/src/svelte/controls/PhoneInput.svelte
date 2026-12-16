<!-- Phone field: digits normalized into the (415) 555-2671 shape as you type
  (10-digit NANP input), tel keyboard on mobile. The model is always the
  formatted string; caret editing is end-anchored by design. -->
<script lang="ts">
  import { formatPhone } from "../../engine/control-input.ts"
  import { cn } from "../../tailwind/lib.ts"
  import Input from "./Input.svelte"
  import type { HTMLInputAttributes } from "svelte/elements"
  import type { PhoneInputProps } from "./props"

  let {
    modelValue,
    placeholder = "(555) 123-4567",
    autocomplete = "tel",
    disabled,
    class: className,
    onUpdateModelValue,
    ...rest
  }: PhoneInputProps = $props()
</script>

<Input
  {...rest}
  type="tel"
  inputmode="tel"
  modelValue={modelValue ?? ""}
  {placeholder}
  autocomplete={autocomplete as HTMLInputAttributes["autocomplete"]}
  {disabled}
  class={cn(className)}
  onUpdateModelValue={(v) => onUpdateModelValue?.(formatPhone(v))}
/>
