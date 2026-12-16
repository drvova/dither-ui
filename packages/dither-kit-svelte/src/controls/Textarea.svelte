<!-- The kit's multi-line field: a `<textarea>` in the control's chrome,
  wired to the `DitherField` around it. -->
<script lang="ts">
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { CONTROL, CONTROL_INVALID } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useField } from "../runtime/field.svelte"
  import type { DitherTextareaProps } from "./props"

  let {
    modelValue = "",
    placeholder,
    rows = 4,
    resize = "vertical",
    disabled = false,
    readonly = false,
    invalid: invalidProp = false,
    class: className,
    style,
    onUpdateModelValue,
    oninput,
    ...rest
  }: DitherTextareaProps = $props()

  const field = useField()
  const invalid = $derived(invalidProp || field?.invalid() || false)
  const css = $derived(
    [style, `resize: ${resize}`, invalid && `border-color: ${cssColor("red")}`].filter(Boolean).join("; "),
  )
</script>

<textarea
  {...rest}
  id={rest.id ?? field?.controlId()}
  value={modelValue}
  {placeholder}
  {rows}
  {disabled}
  {readonly}
  aria-invalid={invalid || undefined}
  aria-describedby={rest["aria-describedby"] ?? field?.describedBy()}
  style={css}
  class={cn(
    CONTROL,
    invalid && CONTROL_INVALID,
    "block w-full leading-relaxed read-only:cursor-default read-only:bg-card/40 read-only:text-muted-foreground",
    className,
  )}
  oninput={(e) => {
    onUpdateModelValue?.(e.currentTarget.value)
    // The caller's own listener still hears it.
    oninput?.(e)
  }}
></textarea>
