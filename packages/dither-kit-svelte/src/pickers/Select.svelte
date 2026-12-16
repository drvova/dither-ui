<!-- The kit's select: a trigger button and a listbox popover, arrows,
  Home and End walking the enabled options, Enter or Space picking, Escape,
  Tab or a press outside closing; wired to the `DitherField` around it. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { isTab, nextEnabled } from "@dither-ui/kit/engine/keys.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { edgeEnabled } from "@dither-ui/kit/engine/pick.ts"
  import { CONTROL, CONTROL_INVALID, POPOVER } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useField } from "../runtime/field.svelte"
  import Presence from "../runtime/Presence.svelte"
  import type { DitherSelectProps, Option } from "./props"
  import "@dither-ui/kit/engine/DitherSelect.css"

  let {
    options,
    modelValue,
    onUpdateModelValue,
    placeholder = "Select…",
    color = "blue",
    disabled = false,
    invalid: invalidProp = false,
    class: className,
    onclick,
    onkeydown,
    ...rest
  }: DitherSelectProps = $props()

  const field = useField()
  let root: HTMLDivElement | undefined
  let trigger: HTMLButtonElement | undefined
  let open = $state(false)
  let highlighted = $state(-1)
  const uid = $props.id()
  const idBase = `dk-select-${uid}`
  const listId = `${idBase}-listbox`
  const selected = $derived(options.find((o) => o.value === modelValue) ?? null)
  const marker = $derived(cssColor(color))
  const invalid = $derived(invalidProp || field?.invalid() || false)
  const optionId = (i: number) => `${idBase}-option-${i}`

  function openPanel() {
    if (disabled) return
    open = true
    const selectedIndex = options.findIndex((o) => o.value === modelValue && !o.disabled)
    highlighted = selectedIndex >= 0 ? selectedIndex : options.findIndex((o) => !o.disabled)
  }
  function close() {
    open = false
  }
  function pick(o: Option) {
    if (o.disabled) return
    onUpdateModelValue?.(o.value)
    close()
    queueMicrotask(() => trigger?.focus())
  }
  function move(dir: number) {
    const i = nextEnabled(options, highlighted, dir)
    if (i >= 0) highlighted = i
  }
  function edge(toEnd: boolean) {
    highlighted = edgeEnabled(options, toEnd)
  }
  function onKeydown(e: KeyboardEvent) {
    if (!open) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault()
        openPanel()
        if (e.key === "ArrowUp") edge(true)
      }
      return
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      move(e.key === "ArrowDown" ? 1 : -1)
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault()
      edge(e.key === "End")
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      const option = options[highlighted]
      if (option) pick(option)
    } else if (e.key === "Escape" || isTab(e)) close()
  }
  function onOutside(e: PointerEvent) {
    if (open && root && !root.contains(e.target as Node)) close()
  }
  onMount(() => {
    document.addEventListener("pointerdown", onOutside)
    return () => document.removeEventListener("pointerdown", onOutside)
  })
</script>

<div bind:this={root} class={cn("relative", className)}
  ><!-- svelte-ignore a11y_role_supports_aria_props_implicit --><button
    type="button"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls={listId}
    aria-activedescendant={open && highlighted >= 0 ? optionId(highlighted) : undefined}
    aria-invalid={invalid || undefined}
    aria-describedby={field?.describedBy()}
    id={field?.controlId()}
    {disabled}
    style={invalid ? `border-color: ${cssColor("red")}` : undefined}
    class={cn(CONTROL, invalid && CONTROL_INVALID, "flex w-full items-center justify-between gap-3 text-left")}
    {...rest}
    bind:this={trigger}
    onclick={(e) => {
      if (open) close()
      else openPanel()
      onclick?.(e)
    }}
    onkeydown={(e) => {
      onKeydown(e)
      onkeydown?.(e)
    }}
    ><span class={cn("truncate", selected ? "text-foreground" : "text-muted-foreground")}
      >{selected?.label ?? placeholder}</span
    ><span
      aria-hidden="true"
      class={cn("text-muted-foreground transition-transform motion-reduce:transition-none", open ? "rotate-180" : "")}
      >⌄</span
    ></button
  ><Presence when={open} name="dk-popover"
    >{#snippet children(attach)}<div
        {@attach attach}
        id={listId}
        role="listbox"
        class={cn(POPOVER, "absolute top-full z-30 mt-1 max-h-64 w-full overflow-auto p-1")}
      >{#each options as o, i (i)}<!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events --><div
            id={optionId(i)}
            role="option"
            aria-selected={o.value === modelValue}
            aria-disabled={o.disabled || undefined}
            class={cn(
              "flex min-h-9 items-center justify-between rounded-md px-2.5 py-1.5 text-[12px]",
              i === highlighted && !o.disabled ? "bg-background text-foreground" : "",
              o.disabled
                ? "cursor-default opacity-40"
                : "cursor-pointer text-muted-foreground hover:bg-background hover:text-foreground",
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
      >{/snippet}</Presence
  ></div>
