<!-- A typed select: the field filters the options, arrows walk the
  enabled ones, Enter picks, Escape or a blur puts the text back to the
  last value picked. -->
<script lang="ts">
  import { nextEnabled } from "@dither-ui/kit/engine/keys.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { filterByQuery } from "@dither-ui/kit/engine/pick.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherComboboxProps, Option } from "./props"

  let {
    options,
    modelValue,
    onUpdateModelValue,
    placeholder = "Select…",
    color = "blue",
    disabled = false,
    class: className,
  }: DitherComboboxProps = $props()

  let open = $state(false)
  let highlighted = $state(-1)

  const selected = $derived(options.find((o) => o.value === modelValue) ?? null)
  const marker = $derived(cssColor(color))

  // svelte-ignore state_referenced_locally
  let query = $state(selected?.label ?? "")
  // A new value puts its label in the field.
  // svelte-ignore state_referenced_locally
  let lastValue = modelValue
  $effect.pre(() => {
    if (modelValue === lastValue) return
    lastValue = modelValue
    query = selected?.label ?? ""
  })

  const filtered = $derived(filterByQuery(options, query, (o) => o.label))

  function openPanel() {
    open = true
    const i = filtered.findIndex((o) => o.value === modelValue && !o.disabled)
    highlighted = i >= 0 ? i : filtered.findIndex((o) => !o.disabled)
  }

  function onInput(e: Event & { currentTarget: HTMLInputElement }) {
    query = e.currentTarget.value
    open = true
    highlighted = filtered.findIndex((o) => !o.disabled)
  }

  function pick(o: Option) {
    if (o.disabled) return
    onUpdateModelValue?.(o.value)
    query = o.label
    open = false
  }

  /** Blur / Escape — snap the text back to the last valid value. */
  function revert() {
    open = false
    query = selected?.label ?? ""
  }

  function move(dir: number) {
    const i = nextEnabled(filtered, highlighted, dir)
    if (i >= 0) highlighted = i
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      if (!open) openPanel()
      else move(e.key === "ArrowDown" ? 1 : -1)
    } else if (e.key === "Enter") {
      if (!open) return
      e.preventDefault()
      const o = filtered[highlighted]
      if (o) pick(o)
    } else if (e.key === "Escape" && open) {
      e.preventDefault()
      revert()
    }
  }
</script>

<div class={cn("relative", className)}
  ><!-- svelte-ignore a11y_role_has_required_aria_props --><input
    type="text"
    role="combobox"
    aria-expanded={open}
    aria-autocomplete="list"
    aria-haspopup="listbox"
    {disabled}
    {placeholder}
    value={query}
    class="w-full rounded-md border border-border bg-background/60 px-3 py-2 pr-8 font-mono text-[13px] text-foreground placeholder:text-placeholder focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
    oninput={onInput}
    onclick={() => open || openPanel()}
    onkeydown={onKeydown}
    onblur={revert}
  /><span aria-hidden="true" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
    >▾</span
  >{#if open}<div role="listbox" class="absolute top-full z-30 mt-1 w-full rounded-lg border border-border bg-card p-1"
    >{#if !filtered.length}<div class="px-2 py-1.5 text-[12px] text-muted-foreground italic">no matches</div>{/if}{#each filtered as o, i (i)}<!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events --><div
          role="option"
          aria-selected={o.value === modelValue}
          aria-disabled={o.disabled || undefined}
          class={cn(
            "flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-[12px]",
            i === highlighted && !o.disabled ? "bg-background" : "",
            o.disabled
              ? "cursor-default opacity-40"
              : o.value === modelValue || i === highlighted
                ? "text-foreground"
                : "text-muted-foreground hover:bg-background hover:text-foreground",
          )}
          onpointerenter={() => !o.disabled && (highlighted = i)}
          onpointerdown={(e) => e.preventDefault()}
          onclick={() => pick(o)}
        ><span>{o.label}</span>{#if o.value === modelValue}<span
              aria-hidden="true"
              class="size-2 shrink-0"
              style={`image-rendering: pixelated; background-color: ${marker}`}
            ></span>{/if}</div
        >{/each}</div
    >{/if}</div>
