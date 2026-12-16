<!-- Language picker over a curated BCP 47 list: native select semantics,
  the label the language's own name, the value its tag. An optional
  "System default" first entry keeps the opt-out one option away. -->
<script lang="ts">
  import { LANGUAGES } from "@dither-ui/kit/engine/choices.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { LanguageSelectProps } from "./props"

  let {
    modelValue = "en",
    includeDefault = false,
    defaultLabel = "System default",
    disabled = false,
    class: className,
    onUpdateModelValue,
    onchange,
    ...rest
  }: LanguageSelectProps = $props()

  const options = $derived(includeDefault ? [{ code: "", label: defaultLabel }, ...LANGUAGES] : LANGUAGES)
</script>

<!-- Its model listens beside the caller's own `onchange`, never in its place. -->
<select
  aria-label="Language"
  {...rest}
  value={modelValue}
  {disabled}
  class={cn(
    "min-h-10 w-full rounded-md border border-border bg-background/60 px-3 py-2 font-mono text-[13px] text-foreground outline-none transition-[border-color,box-shadow] hover:border-foreground/25 focus-visible:border-ring disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none",
    className,
  )}
  onchange={(e) => {
    onUpdateModelValue?.(e.currentTarget.value)
    onchange?.(e)
  }}
  >{#each options as lang (lang.code)}<option value={lang.code}
      >{lang.label}</option
    >{/each}</select
>
