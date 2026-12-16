<!-- Money entry: the model stays a plain decimal string ("1234.56"), the
  DISPLAY groups thousands while blurred and shows raw digits while focused
  so the caret and typing stay predictable. One dot, digits only. -->
<script lang="ts">
  import { currencyDisplay, sanitizeCurrency } from "@dither-ui/kit/engine/control-input.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Input from "./Input.svelte"
  import type { CurrencyInputProps } from "./props"

  let {
    modelValue,
    placeholder = "0.00",
    prefix = "$",
    locale = "en-US",
    disabled,
    invalid,
    class: className,
    onUpdateModelValue,
    onfocus,
    onblur,
    ...rest
  }: CurrencyInputProps = $props()

  let focused = $state(false)

  const display = $derived.by(() => {
    if (focused) return modelValue ?? ""
    return currencyDisplay(modelValue ?? "", locale)
  })
</script>

<div class="relative">
  {#if prefix}<span
      class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground"
      aria-hidden="true"
    >
      {prefix}
    </span>{/if}<Input
    {...rest}
    inputmode="decimal"
    modelValue={display}
    {placeholder}
    {disabled}
    {invalid}
    class={cn("text-right tabular-nums", prefix && "pl-7", className)}
    onfocus={(e) => {
      focused = true
      onfocus?.(e)
    }}
    onblur={(e) => {
      focused = false
      onblur?.(e)
    }}
    onUpdateModelValue={(v) => onUpdateModelValue?.(sanitizeCurrency(v))}
  />
</div>
