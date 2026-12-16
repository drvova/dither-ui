<!-- Shortcut capture: the field listens, modifiers hold until a non-modifier
  arrives, Escape clears, Tab and Shift+Tab move focus on as anywhere (a
  bare Tab is never a shortcut: taking it would trap the keyboard). Value
  shape: `Ctrl+Shift+K` (order Ctrl, Alt, Shift, Meta + normalized key).
  Repeat keys are ignored so holding a combo doesn't re-fire. -->
<script lang="ts">
  import { readHotkey } from "@dither-ui/kit/engine/control-input.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Input from "./Input.svelte"
  import type { HotkeyInputProps } from "./props"

  let {
    modelValue,
    placeholder = "Press a shortcut…",
    disabled,
    class: className,
    onUpdateModelValue,
    onkeydown,
    ...rest
  }: HotkeyInputProps = $props()

  function onKeydown(e: KeyboardEvent) {
    if (disabled) return
    const press = readHotkey(e)
    if (press.kind === "pass") return
    e.preventDefault()
    if (press.kind === "clear") onUpdateModelValue?.("")
    else if (press.kind === "combo") onUpdateModelValue?.(press.combo)
  }
</script>

<Input
  {...rest}
  readonly
  modelValue={modelValue ?? ""}
  placeholder={modelValue ? "" : placeholder}
  {disabled}
  class={cn("cursor-default", className)}
  onkeydown={(e) => {
    onKeydown(e)
    onkeydown?.(e)
  }}
/>
