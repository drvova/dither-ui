<!-- A modal that unfolds from a line at the view's centre to fill it, in a
  portal: focus moves in on open, Tab stays inside, Escape and (unless told
  otherwise) a press on the backdrop close it, and focus returns to its
  opener. -->
<script lang="ts">
  import { untrack } from "svelte"
  import type { Attachment } from "svelte/attachments"
  import { focusablesIn, trapKeys } from "@dither-ui/kit/engine/keys.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Portal from "../primitives/Portal.svelte"
  import Presence from "../runtime/Presence.svelte"
  import type { CenterMorphModalProps } from "./props"
  import "@dither-ui/kit/engine/CenterMorphModal.css"

  let {
    open,
    label = "Modal",
    closeOnBackdrop = true,
    class: className,
    onClose,
    children: content,
  }: CenterMorphModalProps = $props()

  let panel: HTMLElement | undefined = $state()
  let close: HTMLButtonElement | undefined = $state()
  let previousFocus: HTMLElement | null = null

  const focusable = () => focusablesIn(panel)
  function focusInitial() {
    close?.focus()
    focusable()[0]?.focus()
  }
  function onKeydown(e: KeyboardEvent) {
    trapKeys(e, focusable(), () => onClose?.())
  }
  function onPointerdown(e: PointerEvent) {
    if (e.target === e.currentTarget && closeOnBackdrop) onClose?.()
  }
  $effect(() => {
    const now = open
    untrack(() => {
      if (now) {
        previousFocus = document.activeElement as HTMLElement | null
        queueMicrotask(focusInitial)
      } else {
        const restore = previousFocus
        previousFocus = null
        queueMicrotask(() => restore?.focus())
      }
    })
  })
  $effect(() => () => previousFocus?.focus())

  /** Native listeners: the Escape that closes it must stop at the sheet. */
  const bindSheet: Attachment<HTMLDivElement> = (el) => {
    el.addEventListener("pointerdown", onPointerdown)
    el.addEventListener("keydown", onKeydown)
    return () => {
      el.removeEventListener("pointerdown", onPointerdown)
      el.removeEventListener("keydown", onKeydown)
    }
  }
</script>

<Portal
  ><Presence when={open} name="dk-cmm"
    >{#snippet children(attach)}<div {@attach attach} {@attach bindSheet} class="fixed inset-0 z-50 bg-black/65 p-4 sm:p-6"
        ><!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role --><section
          bind:this={panel}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          class={cn(
            "dk-cmm-panel relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-border/80 bg-card font-mono shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]",
            className,
          )}
          ><button
            bind:this={close}
            type="button"
            class={cn(
              CONTROL_BUTTON,
              "absolute right-4 top-4 z-10 flex size-8 items-center justify-center rounded-md border border-border/70 bg-background/85 text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
            )}
            aria-label="Close"
            onclick={() => onClose?.()}>×</button
          ><div class="min-h-0 flex-1 overflow-auto p-6">{@render content?.()}</div></section
        ></div
      >{/snippet}</Presence
  ></Portal
>
