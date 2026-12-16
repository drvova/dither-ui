<!-- Search field: a leading glyph, a one-click clear (shown only when there
  is something to clear), Escape empties the field. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Input from "../controls/Input.svelte"
  import Icon from "../primitives/Icon.svelte"
  import type { SearchInputProps } from "./props"

  let {
    modelValue,
    placeholder,
    disabled,
    class: className,
    onUpdateModelValue,
    onClear,
    onkeydown,
    ...rest
  }: SearchInputProps = $props()

  const clear = () => {
    onUpdateModelValue?.("")
    onClear?.()
  }
</script>

<div class="relative"
  ><Icon
    name="Search"
    size={14}
    class="pointer-events-none absolute left-2.5 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
  /><Input
    {...rest}
    type="search"
    modelValue={modelValue ?? ""}
    placeholder={placeholder ?? "Search…"}
    {disabled}
    class={cn("pl-8 pr-8 [&::-webkit-search-cancel-button]:appearance-none", className)}
    onUpdateModelValue={(v) => onUpdateModelValue?.(v)}
    onkeydown={(e) => {
      // Escape is the field's own: it clears and goes no further.
      if (e.key === "Escape") {
        e.stopPropagation()
        clear()
        return
      }
      onkeydown?.(e)
    }}
  />{#if modelValue}<button
      type="button"
      aria-label="Clear search"
      class="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground"
      onclick={clear}><Icon name="Close" size={13} /></button
    >{/if}</div
>
