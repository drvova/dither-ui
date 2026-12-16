<!-- The kit's text field: an `<input>` in the control's chrome, wired to
  the `DitherField` around it (its id, what describes it, its error). -->
<script lang="ts">
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { CONTROL, CONTROL_INVALID } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useField } from "../runtime/field.svelte"
  import type { DitherInputProps } from "./props"

  let {
    modelValue = "",
    type = "text",
    placeholder,
    disabled = false,
    readonly,
    invalid: invalidProp = false,
    class: className,
    style,
    onUpdateModelValue,
    oninput,
    ...rest
  }: DitherInputProps = $props()

  const field = useField()
  const invalid = $derived(invalidProp || field?.invalid() || false)
  const css = $derived([style, invalid && `border-color: ${cssColor("red")}`].filter(Boolean).join("; "))
</script>

<!-- The model listens beside the caller's own `oninput`, never in its place. -->
<input
  {...rest}
  {type}
  value={modelValue}
  {placeholder}
  id={rest.id ?? field?.controlId()}
  {disabled}
  {readonly}
  aria-invalid={invalid || undefined}
  aria-describedby={rest["aria-describedby"] ?? field?.describedBy()}
  style={css}
  class={cn(
    CONTROL,
    invalid && CONTROL_INVALID,
    "w-full read-only:cursor-default read-only:bg-card/40 read-only:text-muted-foreground",
    className,
  )}
  oninput={(e) => {
    onUpdateModelValue?.(e.currentTarget.value)
    oninput?.(e)
  }}
/>
