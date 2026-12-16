<!-- A row of toggles: one pressed (`radiogroup`, arrow keys roving between
  them) or any (`group`, each `aria-pressed`). -->
<script lang="ts">
  import { rovingKeys } from "@dither-ui/kit/engine/keys.ts"
  import { labelFill } from "@dither-ui/kit/engine/label-fill.ts"
  import { fillOf } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import LabelFill from "../runtime/LabelFill.svelte"
  import type { DitherToggleGroupProps, Option } from "./props"
  import { TOGGLE_HEIGHT, togglePaint } from "@dither-ui/kit/engine/control-paint.ts"

  let {
    options,
    modelValue,
    onUpdateModelValue,
    type = "single",
    color = "blue",
    class: className,
  }: DitherToggleGroupProps = $props()

  // A bright fill takes black ink: white on it would sink under AA.
  const darkInk = $derived(labelFill(fillOf(color), "gradient", "straight").darkInk)
  const paint = $derived(togglePaint(fillOf(color)))

  const btns: HTMLButtonElement[] = []

  function isOn(o: Option): boolean {
    return Array.isArray(modelValue) ? modelValue.includes(o.value) : modelValue === o.value
  }

  const activeIndex = $derived.by(() => {
    if (Array.isArray(modelValue)) return 0
    const i = options.findIndex((o) => o.value === modelValue)
    return i >= 0 ? i : 0
  })

  function pick(o: Option) {
    if (o.disabled) return
    if (type === "multiple") {
      const cur = Array.isArray(modelValue) ? modelValue : []
      onUpdateModelValue?.(cur.includes(o.value) ? cur.filter((v) => v !== o.value) : [...cur, o.value])
    } else {
      onUpdateModelValue?.(o.value)
    }
  }

  function onKeydown(e: KeyboardEvent) {
    if (type !== "single") return
    const i = rovingKeys(e, options, activeIndex)
    if (i < 0) return
    onUpdateModelValue?.(options[i]!.value)
    queueMicrotask(() => btns[i]?.focus())
  }
</script>

<div
  role={type === "single" ? "radiogroup" : "group"}
  class={cn("inline-flex gap-1 rounded-md border border-border/60 p-1", className)}
  onkeydown={onKeydown}
  >{#each options as o, i (o)}<button
      {@attach (el: HTMLButtonElement) => void (btns[i] = el)}
      type="button"
      role={type === "single" ? "radio" : undefined}
      aria-checked={type === "single" ? isOn(o) : undefined}
      aria-pressed={type === "multiple" ? isOn(o) : undefined}
      tabindex={type === "single" ? (i === activeIndex ? 0 : -1) : undefined}
      disabled={o.disabled}
      class={cn(
        "relative isolate overflow-hidden rounded-md border px-2.5 py-1.5 font-mono text-[12px] transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
        isOn(o)
          ? darkInk
            ? "border-transparent text-black"
            : "border-transparent text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground",
      )}
      onclick={() => pick(o)}
      >{#if isOn(o)}<LabelFill {paint} height={TOGGLE_HEIGHT} />{/if}<span class="relative block leading-[18px]"
        >{o.label}</span
      ></button
    >{/each}</div
>
