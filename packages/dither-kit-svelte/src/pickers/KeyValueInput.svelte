<!-- Repeatable key/value rows: headers, metadata, query params. Every edit
  hands on the whole array (the parent owns the source of truth); empty
  rows are the caller's to keep or prune. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Input from "../controls/Input.svelte"
  import Icon from "../primitives/Icon.svelte"
  import type { KeyValueInputProps, KeyValueRow } from "./props"

  let { modelValue, disabled = false, class: className, onUpdateModelValue }: KeyValueInputProps = $props()

  const clone = (): KeyValueRow[] => (modelValue ?? []).map((r) => ({ ...r }))

  function updateRow(index: number, field: keyof KeyValueRow, text: string) {
    const next = clone()
    if (!next[index]) return
    next[index][field] = text
    onUpdateModelValue?.(next)
  }

  function addRow() {
    onUpdateModelValue?.([...clone(), { key: "", value: "" }])
  }

  function removeRow(index: number) {
    onUpdateModelValue?.(clone().filter((_, i) => i !== index))
  }
</script>

<!-- By position, as the rows are keyed: a row's fields stay in the page
  (and keep their focus) while its text changes. -->
<div class={cn("grid gap-2", className)}
  >{#each modelValue ?? [] as row, i (i)}<div class={cn("flex items-center gap-2", disabled && "opacity-40")}
      ><Input
        modelValue={row.key}
        placeholder="key"
        {disabled}
        class="w-1/3 font-mono text-[12.5px]"
        onUpdateModelValue={(v) => updateRow(i, "key", v)}
      /><Input
        modelValue={row.value}
        placeholder="value"
        {disabled}
        class="flex-1"
        onUpdateModelValue={(v) => updateRow(i, "value", v)}
      /><button
        type="button"
        aria-label={`Remove row ${i + 1}`}
        {disabled}
        class="rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none motion-reduce:transition-none"
        onclick={() => removeRow(i)}><Icon name="Close" size={13} /></button
      ></div
    >{/each}<button
    type="button"
    {disabled}
    class="justify-self-start rounded border border-dashed border-border/70 px-2.5 py-1 text-[12px] text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none"
    onclick={addRow}>+ Add row</button
  ></div
>
