<!-- Tags as chips in one field: Enter or comma commits, Backspace on an
  empty input pulls the last chip back in, each chip's × removes it.
  Trimmed, case-deduped, `max`-capped. -->
<script lang="ts">
  import { commitTag } from "@dither-ui/kit/engine/pick.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Icon from "../primitives/Icon.svelte"
  import type { TagInputProps } from "./props"

  let {
    modelValue,
    placeholder = "Add tag…",
    max = Infinity,
    disabled = false,
    class: className,
    onUpdateModelValue,
  }: TagInputProps = $props()

  let draft = $state("")

  function add(text: string) {
    if (disabled) return
    const next = commitTag(modelValue ?? [], text, max)
    if (next === null) return
    if (next !== "clear") onUpdateModelValue?.(next)
    draft = ""
  }

  function remove(index: number) {
    onUpdateModelValue?.((modelValue ?? []).filter((_, i) => i !== index))
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      add(draft)
    } else if (e.key === "Backspace" && draft === "") {
      const current = modelValue ?? []
      if (current.length > 0) remove(current.length - 1)
    }
  }
</script>

<div
  class={cn(
    "flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border border-border bg-background/60 px-2 py-1.5 transition-[border-color,box-shadow] focus-within:border-ring motion-reduce:transition-none",
    disabled && "pointer-events-none opacity-40",
    className,
  )}
  >{#each modelValue ?? [] as tag, i (i)}<span
      class="inline-flex items-center gap-1 rounded border border-border/70 bg-card px-1.5 py-0.5 text-[12px]"
      >{tag}<button
        type="button"
        aria-label={`Remove ${tag}`}
        class="-m-[5px] rounded p-[7px] text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
        onclick={() => remove(i)}><Icon name="Close" size={10} /></button
      ></span
    >{/each}{#if !disabled}<input
      value={draft}
      placeholder={(modelValue ?? []).length === 0 ? placeholder : ""}
      aria-label={placeholder || "Add a tag"}
      class="min-w-20 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-placeholder"
      oninput={(e) => (draft = e.currentTarget.value)}
      onkeydown={onKeydown}
      onblur={() => add(draft)}
    />{/if}</div
>
