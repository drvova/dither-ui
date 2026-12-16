<!-- A confirmation over a backdrop, in a portal: focus lands on Cancel as it
  opens, Tab stays inside, Escape and a press on the backdrop cancel, and
  focus returns to its opener. -->
<script lang="ts">
  import { untrack } from "svelte"
  import { focusablesIn, trapKeys } from "@dither-ui/kit/engine/keys.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import DitherButton from "../controls/Button.svelte"
  import Portal from "../primitives/Portal.svelte"
  import Presence from "../runtime/Presence.svelte"
  import type { DitherAlertDialogProps } from "./props"
  import "@dither-ui/kit/engine/DitherAlertDialog.css"

  let {
    open,
    title,
    description,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    danger = false,
    onConfirm,
    onCancel,
  }: DitherAlertDialogProps = $props()

  let panel: HTMLDivElement | undefined = $state()
  let cancel: HTMLButtonElement | undefined = $state()
  let previousFocus: HTMLElement | null = null
  function onKeydown(e: KeyboardEvent) {
    trapKeys(e, focusablesIn(panel), () => onCancel?.())
  }
  $effect(() => {
    const now = open
    untrack(() => {
      if (now) {
        previousFocus = document.activeElement as HTMLElement | null
        queueMicrotask(() => cancel?.focus())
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
  ><Presence when={open} name="dk-fade"
    >{#snippet children(attach)}<!-- svelte-ignore a11y_interactive_supports_focus --><div
        {@attach attach}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        class="dk-alert-dialog fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-6"
        onpointerdown={(e) => e.target === e.currentTarget && onCancel?.()}
        onkeydown={onKeydown}
      ><div
          bind:this={panel}
          class="w-full max-w-md rounded-xl border border-border/80 bg-card font-mono shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]"
        ><div class="px-4 pt-4"
            ><span class="text-sm font-medium">{title}</span>{#if description}<p
                class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
              >{description}</p>{/if}</div
          ><div class="flex justify-end gap-2 p-4"
            ><button
              bind:this={cancel}
              type="button"
              class={cn(
                CONTROL_BUTTON,
                "min-h-10 rounded-md border border-border px-4 py-2 font-mono text-xs text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
              )}
              onclick={() => onCancel?.()}>{cancelLabel}</button
            ><DitherButton color={danger ? "red" : "blue"} onclick={() => onConfirm?.()}>{confirmLabel}</DitherButton
            ></div
          ></div
        ></div
      >{/snippet}</Presence
  ></Portal
>
