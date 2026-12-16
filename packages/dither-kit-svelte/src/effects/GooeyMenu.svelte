<!-- Action buttons that melt out of one trigger: the classic SVG goo filter
  (blur + alpha contrast) fuses the circles while they travel. Reduced
  motion drops the travel; items simply appear. -->
<script lang="ts" module>
  /** The matrix's `mode`, carried beside it (the element's own attribute is
   * `type`, whose default is the matrix). */
  const MODE: object = { mode: "matrix" }
</script>

<script lang="ts">
  import { gooOffset } from "@dither-ui/kit/engine/effect-motion.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { GooeyMenuProps } from "./props"

  let {
    items,
    modelValue = false,
    onUpdateModelValue,
    direction = "up",
    spacing = 52,
    onSelect,
    label = "Actions",
    class: className,
  }: GooeyMenuProps = $props()

  // The filter's id, one a menu: the same on the server and in the page.
  const uid = $props.id()
  const id = `dk-goo-${uid}`
  const offset = (i: number) => gooOffset(i, modelValue, direction, spacing)
  function pick(value: string) {
    onSelect?.(value)
    onUpdateModelValue?.(false)
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class={cn("relative inline-block", className)}
  onkeydown={(e) => {
    if (e.key === "Escape") onUpdateModelValue?.(false)
  }}
><svg class="absolute size-0" aria-hidden="true"
    ><defs
      ><filter {id}
        ><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" /><feColorMatrix
          in="blur"
          {...MODE}
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
          result="goo"
        /><feComposite in="SourceGraphic" in2="goo" operator="atop" /></filter
      ></defs
    ></svg
  ><div style:filter={`url(#${id})`}>{#each items as it, i (it)}<button
        type="button"
        aria-label={it.label}
        title={it.label}
        tabindex={modelValue ? 0 : -1}
        class={cn(
          "absolute top-0 left-0 grid size-11 place-items-center rounded-full border border-border/60 bg-card transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
          CONTROL_BUTTON,
          modelValue ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        style:transform={offset(i)}
        style:transition-delay={modelValue ? `${i * 40}ms` : "0ms"}
        onclick={() => pick(it.value)}
        ><span aria-hidden="true" class="size-2 rounded-[2px]" style:background={cssColor(it.color ?? "blue")}
        ></span></button
      >{/each}<button
      type="button"
      aria-label={label}
      aria-expanded={modelValue}
      class={cn(
        "relative grid size-11 place-items-center rounded-full border border-border/60 bg-card text-foreground",
        CONTROL_BUTTON,
      )}
      onclick={() => onUpdateModelValue?.(!modelValue)}
      ><span
        aria-hidden="true"
        class={`text-[15px] leading-none transition-transform duration-300 motion-reduce:transition-none ${
          modelValue ? "rotate-45" : ""
        }`}>+</span
      ></button
    ></div
  ></div>
