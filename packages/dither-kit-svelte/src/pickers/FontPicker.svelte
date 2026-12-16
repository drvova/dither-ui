<!-- Font stack picker: each option shows its own name in its own family,
  so the preview is the choice. The value is the CSS font stack. -->
<script lang="ts">
  import { FONT_STACKS } from "@dither-ui/kit/engine/choices.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { FontPickerProps } from "./props"

  let { modelValue, onUpdateModelValue, disabled = false, class: className }: FontPickerProps = $props()
</script>

<div
  role="radiogroup"
  aria-label="Font"
  class={cn(
    "grid gap-1 rounded-md border border-border bg-background/60 p-1.5",
    disabled && "pointer-events-none opacity-40",
    className,
  )}
  >{#each FONT_STACKS as font (font.stack)}<label
      class={`flex cursor-pointer items-center justify-between gap-3 rounded px-2.5 py-2 transition-colors motion-reduce:transition-none ${
        modelValue === font.stack
          ? "bg-accent/15 text-foreground"
          : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
      }`}
      ><input
        class="sr-only"
        type="radio"
        name="dk-font-picker"
        value={font.stack}
        checked={modelValue === font.stack}
        {disabled}
        onchange={() => onUpdateModelValue?.(font.stack)}
      /><span class="text-[13px]" style={`font-family: ${font.stack}`}>{font.label}</span><span
        class="text-[11px] text-muted-foreground">Aa 123</span
      ></label
    >{/each}</div
>
