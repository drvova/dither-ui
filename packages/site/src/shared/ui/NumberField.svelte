<!-- A labelled number, held to its bounds as it is typed, with its unit
  after it. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { breakable } from "@/shared/lib/words"
  import type { NumberFieldProps } from "./props"

  let {
    label,
    modelValue,
    min,
    max,
    step,
    unit,
    class: className,
    onUpdateModelValue,
    ...rest
  }: NumberFieldProps = $props()

  function oninput(e: Event & { currentTarget: HTMLInputElement }) {
    const v = Number(e.currentTarget.value)
    let n = Number.isFinite(v) ? v : 0
    if (min != null) n = Math.max(min, n)
    if (max != null) n = Math.min(max, n)
    onUpdateModelValue?.(n)
  }
</script>

<label {...rest} class={cn("flex items-center gap-2 text-[11px] text-muted-foreground", className)}
  ><span class="prop-name">{breakable(label)}</span><span class="relative flex-1"
    ><input
      type="number"
      name={label}
      autocomplete="off"
      value={modelValue}
      {min}
      {max}
      step={step ?? 1}
      class={cn(
        "w-full min-w-0 rounded-md border border-edge bg-background/60 px-2 py-1 text-xs tabular-nums text-foreground outline-none [appearance:textfield] focus:border-ring [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        unit ? "pr-6" : "",
      )}
      {oninput}
    />{#if unit}<span
        class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground"
        >{unit}</span
      >{/if}</span
  ></label
>
