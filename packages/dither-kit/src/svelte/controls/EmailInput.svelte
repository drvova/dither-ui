<!-- Email field with the mobile keyboard and autofill contract baked in:
  type=email, inputmode=email, autocomplete=email — the three things a bare
  text input gets wrong. -->
<script lang="ts">
  import { cn } from "../../tailwind/lib.ts"
  import Input from "./Input.svelte"
  import type { HTMLInputAttributes } from "svelte/elements"
  import type { EmailInputProps } from "./props"

  let {
    modelValue,
    placeholder = "you@example.com",
    autocomplete = "email",
    disabled,
    invalid,
    class: className,
    onUpdateModelValue,
    ...rest
  }: EmailInputProps = $props()
</script>

<Input
  {...rest}
  type="email"
  inputmode="email"
  modelValue={modelValue ?? ""}
  {placeholder}
  autocomplete={autocomplete as HTMLInputAttributes["autocomplete"]}
  {disabled}
  {invalid}
  class={cn(className)}
  onUpdateModelValue={(v) => onUpdateModelValue?.(v)}
/>
