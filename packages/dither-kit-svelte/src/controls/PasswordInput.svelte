<!-- Password field with a reveal toggle: type flips text/password, the button
  carries the accessible name and never submits (type=button). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Icon from "../primitives/Icon.svelte"
  import Input from "./Input.svelte"
  import type { PasswordInputProps } from "./props"

  let {
    modelValue,
    placeholder,
    disabled,
    invalid,
    class: className,
    onUpdateModelValue,
    ...rest
  }: PasswordInputProps = $props()

  let shown = $state(false)
</script>

<div class="relative">
  <Input
    {...rest}
    modelValue={modelValue ?? ""}
    type={shown ? "text" : "password"}
    {placeholder}
    {disabled}
    {invalid}
    class={cn("pr-9", className)}
    onUpdateModelValue={(v) => onUpdateModelValue?.(v)}
  /><button
    type="button"
    aria-label={shown ? "Hide password" : "Show password"}
    aria-pressed={shown}
    class="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground"
    onclick={() => (shown = !shown)}
    ><Icon name={shown ? "EyeOff" : "Eye"} size={14} /></button
  >
</div>
