<!-- A one-time code, a digit a box: typing moves on, Backspace on an empty
  box steps back, a paste fills them all; `onComplete` once every box
  holds a digit. -->
<script lang="ts">
  import { untrack } from "svelte"
  import { otpDigit, otpDigits, otpPaste } from "@dither-ui/kit/engine/control-input.ts"
  import type { DitherOtpFieldProps } from "./props"

  let { length = 6, modelValue = "", onUpdateModelValue, onComplete }: DitherOtpFieldProps = $props()

  const inputs: HTMLInputElement[] = []
  let digits = $state<string[]>(untrack(() => otpDigits(modelValue, length)))
  const setDigit = (i: number, v: string) => (digits = digits.map((x, j) => (j === i ? v : x)))

  let last = untrack(() => modelValue)
  $effect(() => {
    const v = modelValue
    if (v === last) return
    last = v
    untrack(() => {
      // Skip our own emit echo — joining drops empty positions, so re-parsing
      // a partial fill would shift digits leftward.
      if (v === digits.join("")) return
      digits = otpDigits(v, length)
    })
  })

  function commit() {
    const joined = digits.join("")
    onUpdateModelValue?.(joined)
    if (digits.every((d) => d !== "")) onComplete?.(joined)
  }

  function onInput(i: number, event: Event & { currentTarget: HTMLInputElement }) {
    const el = event.currentTarget
    const v = otpDigit(el.value)
    el.value = v
    setDigit(i, v)
    if (v && i < length - 1) inputs[i + 1]?.focus()
    commit()
  }

  function onKeydown(i: number, event: KeyboardEvent) {
    if (event.key === "Backspace" && !digits[i] && i > 0) {
      event.preventDefault()
      setDigit(i - 1, "")
      inputs[i - 1]?.focus()
      commit()
    }
  }

  function onPaste(event: ClipboardEvent) {
    const pasted = otpPaste(event.clipboardData?.getData("text") ?? "", length)
    if (!pasted) return
    event.preventDefault()
    digits = otpDigits(pasted, length)
    inputs[Math.min(pasted.length, length - 1)]?.focus()
    commit()
  }
</script>

<div class="flex gap-2" role="group" aria-label="Verification code">
  {#each { length }, i (i)}
    <input
      {@attach (el: HTMLInputElement) => void (inputs[i] = el)}
      type="text"
      maxlength="1"
      inputmode="numeric"
      pattern="[0-9]*"
      autocomplete="one-time-code"
      aria-label={`Digit ${i + 1}`}
      value={digits[i] ?? ""}
      class="h-11 w-9 rounded-md border border-border bg-background/60 text-center font-mono text-[13px] text-foreground outline-none transition-colors focus:border-ring"
      oninput={(e) => onInput(i, e)}
      onkeydown={(e) => onKeydown(i, e)}
      onpaste={onPaste}
    />
  {/each}
</div>
