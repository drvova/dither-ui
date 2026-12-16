import { mergeProps, splitProps } from "solid-js"
import { formatPhone } from "../engine/control-input"
import { cn } from "../tailwind/lib"
import DitherInput, { type DitherInputProps } from "./DitherInput"

/** Phone field: digits normalized into the (415) 555-2671 shape as you type
 * (10-digit NANP input), tel keyboard on mobile. The model is always the
 * formatted string; caret editing is end-anchored by design. */
type Own = {
  /** @docs string (with onUpdateModelValue, formatted)
   * @default "" */
  modelValue?: string
  placeholder?: string
  autocomplete?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}
const OWN = [
  "modelValue",
  "placeholder",
  "autocomplete",
  "disabled",
  "class",
  "onUpdateModelValue",
] as const satisfies readonly (keyof Own)[]

/** What it does not take itself reaches the input. */
export type PhoneInputProps = Own & Omit<DitherInputProps, keyof Own>

export default function PhoneInput(raw: PhoneInputProps) {
  const merged = mergeProps({ placeholder: "(555) 123-4567", autocomplete: "tel" }, raw)
  const [props, rest] = splitProps(merged, OWN)
  return (
    <DitherInput
      {...rest}
      type="tel"
      inputmode="tel"
      modelValue={props.modelValue ?? ""}
      placeholder={props.placeholder}
      autocomplete={props.autocomplete}
      disabled={props.disabled}
      class={cn(props.class)}
      onUpdateModelValue={(v) => props.onUpdateModelValue?.(formatPhone(v))}
    />
  )
}
