<!-- Click-to-edit text: view mode is a button (keyboard reachable; in a
  DitherField it is what the label points at, named by the label and its
  value), edit mode is a focus-selected input. Enter or blur commits (only
  when the value actually changed), Escape reverts — the revert flag
  suppresses the blur commit that would otherwise fire as the input
  unmounts. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useField } from "../runtime/field.svelte"
  import Input from "./Input.svelte"
  import type { InlineEditProps } from "./props"

  let {
    modelValue,
    placeholder = "—",
    disabled = false,
    class: className,
    onUpdateModelValue,
    onSave,
    onCancel,
  }: InlineEditProps = $props()

  const field = useField()
  const named = $derived.by(() => {
    const label = field?.labelId?.()
    return label && field ? `${label} ${field.controlId()}-value` : undefined
  })

  let editing = $state(false)
  let draft = $state("")
  let canceled = false
  let rootEl: HTMLInputElement | undefined

  function enterEdit() {
    if (disabled) return
    draft = modelValue ?? ""
    canceled = false
    editing = true
    queueMicrotask(() => {
      rootEl?.focus()
      rootEl?.select()
    })
  }

  function commit() {
    if (canceled) {
      canceled = false
      return
    }
    // The input leaves the page as editing ends, and blurs as it goes: that
    // blur finds the commit already made.
    if (!editing) return
    editing = false
    const value = draft
    if (value !== (modelValue ?? "")) {
      onUpdateModelValue?.(value)
      onSave?.(value)
    }
  }

  function cancel() {
    canceled = true
    draft = modelValue ?? ""
    editing = false
    onCancel?.()
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault()
      commit()
    } else if (e.key === "Escape") {
      e.stopPropagation()
      e.preventDefault()
      cancel()
    }
  }
</script>

<span class={cn("inline-flex w-full min-w-0", className)}>
  {#if editing}
    <Input
      {@attach (el: HTMLInputElement) => {
        rootEl = el
      }}
      modelValue={draft}
      {placeholder}
      class="py-1"
      onUpdateModelValue={(v) => (draft = v)}
      onkeydown={onKeydown}
      onblur={commit}
    />
  {:else}
    <button
      type="button"
      id={field?.controlId()}
      aria-labelledby={named}
      aria-describedby={field?.describedBy()}
      {disabled}
      class={cn(
        "max-w-full truncate rounded px-1.5 py-1 text-left transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
        !modelValue && "text-muted-foreground",
        "font-mono text-[13px]",
      )}
      onclick={enterEdit}
      ><span id={field ? `${field.controlId()}-value` : undefined}>{modelValue || placeholder}</span></button
    >
  {/if}
</span>
