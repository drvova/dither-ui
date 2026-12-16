<!-- Code entry: monospace textarea where Tab indents (two spaces) and
  Shift+Tab dedents the selected lines — the default browser tab trap is
  the enemy of code fields, so it's handled here once. Escape lets go of
  the keyboard: the Tab after it moves focus on, as a code editor's does. -->
<script lang="ts">
  import { indentCode } from "@dither-ui/kit/engine/control-input.ts"
  import { isTab } from "@dither-ui/kit/engine/keys.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CodeInputProps } from "./props"
  import Textarea from "./Textarea.svelte"

  let {
    modelValue,
    placeholder = "// paste or type…",
    rows = 6,
    disabled,
    class: className,
    onUpdateModelValue,
    onSubmit,
    onkeydown,
    ...rest
  }: CodeInputProps = $props()

  // Escape pressed last: the next Tab is the keyboard's, not the indent's.
  let leaving = false
  function onKeyDown(e: KeyboardEvent & { currentTarget: EventTarget & HTMLTextAreaElement }) {
    // The caller's own listener still hears it.
    onkeydown?.(e)
    const left = leaving
    leaving = e.key === "Escape" || (left && e.key === "Shift")
    if (isTab(e) && left) return
    if (isTab(e) && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault()
      const el = e.currentTarget
      const next = indentCode(el.value, el.selectionStart, el.selectionEnd, e.shiftKey)
      onUpdateModelValue?.(next.value)
      requestAnimationFrame(() => {
        el.selectionStart = next.start
        el.selectionEnd = next.end
      })
      return
    }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      onSubmit?.()
    }
  }
</script>

<Textarea
  {...rest}
  modelValue={modelValue ?? ""}
  {placeholder}
  {rows}
  {disabled}
  class={cn("font-mono text-[12.5px] leading-relaxed", className)}
  onUpdateModelValue={(v) => onUpdateModelValue?.(v)}
  onkeydown={onKeyDown}
/>
