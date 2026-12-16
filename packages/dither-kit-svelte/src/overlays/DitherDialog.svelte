<!-- A modal dialog over a backdrop, in a portal: focus moves in on open (the
  close key first), Tab stays inside, Escape and (unless told otherwise) a
  press on the backdrop close it, and focus returns to its opener. -->
<script lang="ts">
  import { untrack } from "svelte"
  import { focusablesIn, trapKeys } from "@dither-ui/kit/engine/keys.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Portal from "../primitives/Portal.svelte"
  import Presence from "../runtime/Presence.svelte"
  import type { DitherDialogProps } from "./props"
  import "@dither-ui/kit/engine/DitherDialog.css"

  let {
    open,
    title,
    description,
    closeOnBackdrop = true,
    class: className,
    onClose,
    footer,
    children: content,
  }: DitherDialogProps = $props()

  // One id per instance, so two open dialogs never share a label.
  const uid = $props.id()
  const idBase = `dk-dialog-${uid}`
  const titleId = `${idBase}-title`
  const descriptionId = `${idBase}-description`
  let panel: HTMLElement | undefined = $state()
  let close: HTMLButtonElement | undefined = $state()
  let previousFocus: HTMLElement | null = null

  const focusable = () => focusablesIn(panel)
  function focusInitial() {
    close?.focus() ?? focusable()[0]?.focus()
  }
  function onKeydown(e: KeyboardEvent) {
    trapKeys(e, focusable(), () => onClose?.())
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
</script>

<Portal
  ><Presence when={open} name="dk-dialog"
    >{#snippet children(attach)}<!-- svelte-ignore a11y_no_static_element_interactions --><div
        {@attach attach}
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-6"
        onpointerdown={(e) => e.target === e.currentTarget && closeOnBackdrop && onClose?.()}
        onkeydown={onKeydown}
      ><!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role --><section
          bind:this={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : "Dialog"}
          aria-describedby={description ? descriptionId : undefined}
          class={cn(
            "w-full max-w-md overflow-hidden rounded-xl border border-border/80 bg-card font-mono shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]",
            className,
          )}
        ><header class="flex min-h-12 items-start justify-between gap-4 border-b border-border/60 px-4 py-3"
            ><div class="min-w-0"
              >{#if title}<h2 id={titleId} class="text-sm font-medium text-foreground">{title}</h2>{/if}{#if description}<p
                  id={descriptionId}
                  class="mt-1 text-[12px] leading-relaxed text-muted-foreground"
                >{description}</p>{/if}</div
            ><button
              bind:this={close}
              type="button"
              class={cn(
                CONTROL_BUTTON,
                "flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
              )}
              aria-label="Close"
              onclick={() => onClose?.()}>×</button
            ></header
          ><div class="p-4">{@render content?.()}</div
          >{#if footer}<footer class="flex justify-end gap-2 border-t border-border/60 px-4 py-3">{@render footer()}</footer
            >{/if}</section
        ></div
      >{/snippet}</Presence
  ></Portal
>
