<!-- iOS-style picker wheel: a 3D drum on native momentum scroll that snaps
  to the nearest notch. Wheel, touch and spinbutton keys steer it; wheels
  compose side by side for date and time pickers. The drum is CSS: each row
  turns and fades by where it stands in the wheel's scroll, a view timeline
  (`WheelPicker.css`), flat where the browser has none. Reduced motion
  flattens the drum and stills the glides. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { WHEEL_ITEM, wheelIndex, wheelKey } from "@dither-ui/kit/engine/effect-motion.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { WheelPickerProps } from "./props"
  import "@dither-ui/kit/engine/WheelPicker.css"

  let {
    options,
    modelValue,
    rows = 5,
    label = "Wheel picker",
    color = "blue",
    class: className,
    onUpdateModelValue,
  }: WheelPickerProps = $props()

  let scroller: HTMLDivElement | undefined
  let st = $state(0)
  let settle: ReturnType<typeof setTimeout> | undefined
  /** Standing on its value: from here the stylesheet glides it. */
  let ready = $state(false)

  const opts = $derived(options.map((o) => (typeof o === "string" ? { value: o, label: o } : o)))
  const rowCount = $derived(Math.max(3, rows | 1))
  const index = $derived(wheelIndex(st, opts.length))

  function commit() {
    const el = scroller
    if (!el) return
    const i = wheelIndex(el.scrollTop, opts.length)
    if (Math.abs(el.scrollTop - i * WHEEL_ITEM) > 1) el.scrollTo({ top: i * WHEEL_ITEM })
    const v = opts[i]?.value
    if (v !== undefined && v !== modelValue) onUpdateModelValue?.(v)
  }
  function onScroll() {
    const el = scroller
    if (!el) return
    st = el.scrollTop
    clearTimeout(settle)
    settle = setTimeout(commit, 120)
  }
  function go(i: number) {
    const el = scroller
    if (!el) return
    const j = Math.max(0, Math.min(opts.length - 1, i))
    el.scrollTo({ top: j * WHEEL_ITEM })
    const v = opts[j]?.value
    if (v !== undefined && v !== modelValue) onUpdateModelValue?.(v)
  }
  function onKeydown(e: KeyboardEvent) {
    const next = wheelKey(e.key, index, opts.length)
    if (next === null) return
    e.preventDefault()
    go(next)
  }
  const indexOfValue = (v: string | undefined) => opts.findIndex((o) => o.value === v)
  onMount(() => {
    const el = scroller
    if (!el) return
    // where the value stands, at once: the wheel glides only to a new notch
    el.scrollTop = Math.max(0, indexOfValue(modelValue)) * WHEEL_ITEM
    st = el.scrollTop
    ready = true
    return () => clearTimeout(settle)
  })
  // The drum follows the value to its row, wherever the options put it:
  // on a new row, compared by value, from the one it mounted on.
  // svelte-ignore state_referenced_locally
  let row = indexOfValue(modelValue)
  $effect(() => {
    const i = indexOfValue(modelValue)
    if (i === row) return
    row = i
    if (i >= 0 && i !== index) scroller?.scrollTo({ top: i * WHEEL_ITEM })
  })
</script>

<div class={cn("relative inline-block", className)}>
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-7 -translate-y-1/2 rounded-md border-y border-border/70 bg-foreground/[0.04]"
  ></div><div
    bind:this={scroller}
    role="spinbutton"
    tabindex="0"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={opts.length - 1}
    aria-valuenow={index}
    aria-valuetext={opts[index]?.label}
    class="dk-wheel snap-y snap-mandatory select-none overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    style:height={`${rowCount * WHEEL_ITEM}px`}
    style:padding-block={`${((rowCount - 1) / 2) * WHEEL_ITEM}px`}
    style:--dk-wheel-d={String((rowCount + 1) / 2)}
    onscroll={onScroll}
    onkeydown={onKeydown}
    data-ready={ready ? "" : undefined}
  >{#each opts as o, i (i)}<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions --><div
        aria-hidden="true"
        class={cn(
          "dk-wheel-row flex h-7 snap-center items-center justify-center px-3 text-[13px] tabular-nums",
          i === index ? "font-medium" : "text-muted-foreground/80",
        )}
        style:color={i === index ? cssColor(color) : undefined}
        onclick={() => go(i)}
      >{o.label}</div>{/each}</div>
</div>
