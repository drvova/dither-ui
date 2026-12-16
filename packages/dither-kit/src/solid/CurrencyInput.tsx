import { createMemo, createSignal, mergeProps, Show, splitProps } from "solid-js"
import { currencyDisplay, sanitizeCurrency } from "../engine/control-input"
import { cn } from "../tailwind/lib"
import DitherInput, { type DitherInputProps } from "./DitherInput"

/** Money entry: the model stays a plain decimal string ("1234.56"), the
 * DISPLAY groups thousands while blurred and shows raw digits while focused
 * so the caret and typing stay predictable. One dot, digits only. */
type Own = {
  /** @docs string (with onUpdateModelValue, digits[.digits])
   * @default "" */
  modelValue?: string
  placeholder?: string
  prefix?: string
  locale?: string
  disabled?: boolean
  invalid?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}
const OWN = [
  "modelValue",
  "placeholder",
  "prefix",
  "locale",
  "disabled",
  "invalid",
  "class",
  "onUpdateModelValue",
] as const satisfies readonly (keyof Own)[]

/** What it does not take itself reaches the input. */
export type CurrencyInputProps = Own & Omit<DitherInputProps, keyof Own>

export default function CurrencyInput(raw: CurrencyInputProps) {
  const merged = mergeProps({ placeholder: "0.00", prefix: "$", locale: "en-US" }, raw)
  const [props, rest] = splitProps(merged, OWN)

  const [focused, setFocused] = createSignal(false)

  const display = createMemo(() => {
    if (focused()) return props.modelValue ?? ""
    return currencyDisplay(props.modelValue ?? "", props.locale)
  })

  return (
    <div class="relative">
      <Show when={props.prefix}>
        <span
          class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground"
          aria-hidden="true"
        >
          {props.prefix}
        </span>
      </Show>
      <DitherInput
        {...rest}
        inputmode="decimal"
        modelValue={display()}
        placeholder={props.placeholder}
        disabled={props.disabled}
        invalid={props.invalid}
        class={cn("text-right tabular-nums", props.prefix && "pl-7", props.class)}
        on:focus={() => setFocused(true)}
        on:blur={() => setFocused(false)}
        onUpdateModelValue={(v) => props.onUpdateModelValue?.(sanitizeCurrency(v))}
      />
    </div>
  )
}
