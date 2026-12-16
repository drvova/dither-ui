<!-- @-mention autocomplete over a textarea: the mention is read off the
  text before the caret, the list anchors to the field, arrows pick,
  Enter or Tab inserts, Escape closes. A key that moves no caret opens
  nothing, so Tab always leaves: once to insert, then on. -->
<script lang="ts">
  import { isTab } from "@dither-ui/kit/engine/keys.ts"
  import { filterByQuery, insertMention, MENTION_STILL_KEYS, mentionAt } from "@dither-ui/kit/engine/pick.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { MentionInputProps } from "./props"

  let {
    modelValue,
    options = [],
    placeholder = "Write… use @ to mention",
    rows = 3,
    disabled = false,
    class: className,
    onUpdateModelValue,
    onMention,
  }: MentionInputProps = $props()

  let el: HTMLTextAreaElement | undefined
  let open = $state(false)
  let query = $state("")
  let start = 0 // caret index where the @ begins
  let active = $state(0)

  const matches = $derived(filterByQuery(options, query, (o) => o).slice(0, 8))

  function syncOpen() {
    const node = el
    if (!node) return
    const m = mentionAt(node.value, node.selectionStart ?? node.value.length)
    if (m) {
      query = m.query
      start = m.start
      active = 0
      open = matches.length > 0
    } else {
      open = false
    }
  }

  function choose(option: string) {
    const text = modelValue ?? ""
    const node = el
    const caret = node?.selectionStart ?? text.length
    const next = insertMention(text, start, caret, option)
    onUpdateModelValue?.(next.text)
    onMention?.(option)
    open = false
    requestAnimationFrame(() => {
      if (!node) return
      node.focus()
      node.setSelectionRange(next.caret, next.caret)
    })
  }

  function onKeydown(e: KeyboardEvent) {
    if (!open) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      active = (active + 1) % matches.length
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      active = (active - 1 + matches.length) % matches.length
    } else if (e.key === "Enter" || isTab(e)) {
      const pick = matches[active]
      if (pick) {
        e.preventDefault()
        choose(pick)
      }
    } else if (e.key === "Escape") {
      e.preventDefault()
      open = false
    }
  }
</script>

<div class="relative"
  ><textarea
    bind:this={el}
    value={modelValue ?? ""}
    {placeholder}
    {rows}
    {disabled}
    class={cn(
      "min-h-20 w-full resize-y rounded-md border border-border bg-background/60 px-3 py-2 font-mono text-[13px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-placeholder hover:border-foreground/25 focus-visible:border-ring disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none",
      className,
    )}
    oninput={(e) => onUpdateModelValue?.(e.currentTarget.value)}
    onkeyup={(e) => isTab(e) || MENTION_STILL_KEYS.has(e.key) || syncOpen()}
    onclick={syncOpen}
    onkeydown={onKeydown}
  ></textarea
  >{#if open && matches.length > 0}<ul
      role="listbox"
      aria-label="Mention suggestions"
      class="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-auto rounded-md border border-border bg-popover p-1 shadow-lg"
      >{#each matches as option, i (i)}<!-- svelte-ignore a11y_click_events_have_key_events --><li
          role="option"
          aria-selected={i === active}
          class={cn(
            "cursor-pointer rounded px-2 py-1.5 text-[12.5px] transition-colors",
            i === active ? "bg-accent/20 text-foreground" : "text-muted-foreground",
          )}
          onmousedown={(e) => {
            e.preventDefault()
            choose(option)
          }}
          onmousemove={() => (active = i)}
        >{option}</li
        >{/each}</ul
    >{/if}</div
>
