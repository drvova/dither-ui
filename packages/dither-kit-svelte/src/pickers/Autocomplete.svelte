<!-- Free text with suggestions: the field filters them as it is typed,
  arrows walk them (wrapping), Enter takes one, Escape or a blur closes. -->
<script lang="ts">
  import { filterByQuery } from "@dither-ui/kit/engine/pick.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherAutocompleteProps } from "./props"

  let {
    suggestions,
    modelValue,
    placeholder = "Search…",
    disabled = false,
    class: className,
    onUpdateModelValue,
  }: DitherAutocompleteProps = $props()

  let open = $state(false)
  let highlighted = $state(-1)

  const filtered = $derived(filterByQuery(suggestions, modelValue, (s) => s))

  function onInput(e: Event & { currentTarget: HTMLInputElement }) {
    onUpdateModelValue?.(e.currentTarget.value)
    open = true
    highlighted = 0
  }

  function pick(s: string) {
    onUpdateModelValue?.(s)
    open = false
  }

  function move(dir: number) {
    const n = filtered.length
    if (!n) return
    highlighted = (highlighted + dir + n) % n
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      if (!open) {
        open = true
        highlighted = 0
      } else {
        move(e.key === "ArrowDown" ? 1 : -1)
      }
    } else if (e.key === "Enter") {
      if (!open) return
      e.preventDefault()
      const s = filtered[highlighted]
      if (s !== undefined) pick(s)
    } else if (e.key === "Escape" && open) {
      e.preventDefault()
      open = false
    }
  }
</script>

<div class={cn("relative", className)}
  ><!-- svelte-ignore a11y_role_has_required_aria_props --><input
    type="text"
    role="combobox"
    aria-expanded={open && filtered.length > 0}
    aria-autocomplete="list"
    aria-haspopup="listbox"
    {disabled}
    {placeholder}
    value={modelValue}
    class="w-full rounded-md border border-border bg-background/60 px-3 py-2 font-mono text-[13px] text-foreground placeholder:text-placeholder focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
    oninput={onInput}
    onclick={() => (open = true)}
    onkeydown={onKeydown}
    onblur={() => (open = false)}
  />{#if open && filtered.length}<div
      role="listbox"
      class="absolute top-full z-30 mt-1 w-full rounded-lg border border-border bg-card p-1"
    >{#each filtered as s, i (i)}<!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events --><div
          role="option"
          aria-selected={s === modelValue}
          class={cn(
            "cursor-pointer rounded-md px-2 py-1.5 text-[12px]",
            i === highlighted
              ? "bg-background text-foreground"
              : "text-muted-foreground hover:bg-background hover:text-foreground",
          )}
          onpointerenter={() => (highlighted = i)}
          onpointerdown={(e) => e.preventDefault()}
          onclick={() => pick(s)}
        >{s}</div
        >{/each}</div
    >{/if}</div>
