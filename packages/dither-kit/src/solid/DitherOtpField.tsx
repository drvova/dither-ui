import { createEffect, createSignal, Index, mergeProps, on } from "solid-js"
import { otpDigit, otpDigits, otpPaste } from "../engine/control-input"

export type DitherOtpFieldProps = {
  length?: number
  modelValue?: string
  onUpdateModelValue?: (value: string) => void
  onComplete?: (code: string) => void
}

export default function DitherOtpField(raw: DitherOtpFieldProps) {
  const props = mergeProps({ length: 6, modelValue: "" }, raw)

  const inputs: HTMLInputElement[] = []
  const [digits, setDigits] = createSignal<string[]>(otpDigits(props.modelValue, props.length))
  const setDigit = (i: number, v: string) => setDigits((d) => d.map((x, j) => (j === i ? v : x)))

  createEffect(
    on(
      () => props.modelValue,
      (v) => {
        // Skip our own emit echo — joining drops empty positions, so re-parsing
        // a partial fill would shift digits leftward.
        if (v === digits().join("")) return
        setDigits(otpDigits(v, props.length))
      },
      { defer: true },
    ),
  )

  function commit() {
    const joined = digits().join("")
    props.onUpdateModelValue?.(joined)
    if (digits().every((d) => d !== "")) props.onComplete?.(joined)
  }

  function onInput(i: number, event: InputEvent & { currentTarget: HTMLInputElement }) {
    const el = event.currentTarget
    const v = otpDigit(el.value)
    el.value = v
    setDigit(i, v)
    if (v && i < props.length - 1) inputs[i + 1]?.focus()
    commit()
  }

  function onKeydown(i: number, event: KeyboardEvent) {
    if (event.key === "Backspace" && !digits()[i] && i > 0) {
      event.preventDefault()
      setDigit(i - 1, "")
      inputs[i - 1]?.focus()
      commit()
    }
  }

  function onPaste(event: ClipboardEvent) {
    const pasted = otpPaste(event.clipboardData?.getData("text") ?? "", props.length)
    if (!pasted) return
    event.preventDefault()
    setDigits(otpDigits(pasted, props.length))
    inputs[Math.min(pasted.length, props.length - 1)]?.focus()
    commit()
  }

  return (
    <div class="flex gap-2" role="group" aria-label="Verification code">
      <Index each={Array.from({ length: props.length })}>
        {(_, i) => (
          <input
            ref={(el) => (inputs[i] = el)}
            type="text"
            maxlength="1"
            inputmode="numeric"
            pattern="[0-9]*"
            autocomplete="one-time-code"
            aria-label={`Digit ${i + 1}`}
            value={digits()[i] ?? ""}
            class="h-11 w-9 rounded-md border border-border bg-background/60 text-center font-mono text-[13px] text-foreground outline-none transition-colors focus:border-ring"
            onInput={(e) => onInput(i, e)}
            onKeyDown={(e) => onKeydown(i, e)}
            onPaste={onPaste}
          />
        )}
      </Index>
    </div>
  )
}
