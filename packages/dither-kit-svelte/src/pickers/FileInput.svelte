<!-- File picker with a visible selection: a hidden native input (label
  driven, so it is keyboard-reachable), the chosen files listed with
  sizes, per-file remove, one clear-all. The model is `File[]`, owned by
  the parent through `modelValue`. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Button from "../controls/Button.svelte"
  import Icon from "../primitives/Icon.svelte"
  import FileSizeText from "../text/FileSizeText.svelte"
  import type { FileInputProps } from "./props"
  import "@dither-ui/kit/engine/FileInput.css"

  let {
    modelValue,
    multiple = false,
    accept,
    disabled = false,
    buttonLabel = "Choose files",
    class: className,
    onUpdateModelValue,
    onChange,
  }: FileInputProps = $props()

  let inputEl: HTMLInputElement | undefined
  let dragOver = $state(false)

  const files = $derived(modelValue ?? [])

  function commit(next: File[]) {
    onUpdateModelValue?.(next)
    onChange?.(next)
  }

  function onInputFiles() {
    const list = inputEl?.files
    if (!list || list.length === 0) return
    const picked = Array.from(list)
    commit(multiple ? [...files, ...picked] : [picked[0] as File])
    if (inputEl) inputEl.value = ""
  }

  function removeFile(index: number) {
    commit(files.filter((_, i) => i !== index))
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    dragOver = false
    if (disabled) return
    const dropped = Array.from(e.dataTransfer?.files ?? [])
    if (dropped.length === 0) return
    commit(multiple ? [...files, ...dropped] : [dropped[0] as File])
  }
</script>

<div class={cn("grid gap-2", className)}
  ><label
    class={cn(
      "dk-file-drop flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-border/70 bg-card/30 px-4 py-6 text-center transition-colors motion-reduce:transition-none",
      dragOver && "border-accent/70 bg-accent/10",
      disabled && "pointer-events-none opacity-40",
    )}
    ondragover={(e) => {
      e.preventDefault()
      dragOver = !disabled
    }}
    ondragleave={() => (dragOver = false)}
    ondrop={onDrop}
    ><input
      bind:this={inputEl}
      type="file"
      class="sr-only"
      {multiple}
      {accept}
      {disabled}
      onchange={onInputFiles}
    /><Icon name="Plus" size={16} class="text-muted-foreground" /><span class="text-[12.5px] text-muted-foreground"
      >Drop files here or <span class="text-foreground underline underline-offset-2">{buttonLabel}</span></span
    >{#if accept}<span class="text-[11px] text-muted-foreground">{accept}</span>{/if}</label
  >{#if files.length > 0}<ul class="grid gap-1.5"
      >{#each files as file, i (i)}<li class="flex items-center gap-2 rounded border border-border/60 bg-card/50 px-2.5 py-1.5"
          ><Icon name="Check" size={12} class="shrink-0 text-muted-foreground" /><span
            class="min-w-0 flex-1 truncate text-[12.5px] text-foreground">{file.name}</span
          ><FileSizeText bytes={file.size} class="shrink-0 text-[11px] text-muted-foreground" /><button
            type="button"
            aria-label={`Remove ${file.name}`}
            {disabled}
            class="rounded p-1 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none motion-reduce:transition-none"
            onclick={() => removeFile(i)}><Icon name="Close" size={12} /></button
          ></li
        >{/each}</ul
    ><Button variant="solid" {disabled} class="justify-self-start" onclick={() => commit([])}>Clear all</Button
    >{/if}</div
>
