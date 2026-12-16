<!-- The Studio's keyboard shortcuts, a dialog on `?` (never while typing),
  closed by Escape, its own key or a press on the scrim. -->
<script lang="ts">
  import { DitherFocusScope, DitherIcon } from "@dither-ui/kit"
  import Presence from "@dither-ui/kit/svelte/runtime/Presence.svelte"
  import { onMount } from "svelte"
  import { isTyping } from "@/shared/lib/keys"
  import "./ShortcutsHelp.css"

  const GROUPS: { title: string; keys: [string, string][] }[] = [
    {
      title: "Edit",
      keys: [
        ["⌘Z", "Undo"],
        ["⌘⇧Z", "Redo"],
        ["⌘D", "Duplicate"],
        ["⌫", "Delete"],
        ["⌘G", "Group"],
        ["⌘⇧G", "Ungroup"],
        ["⌘L", "Lock / unlock"],
      ],
    },
    {
      title: "Move",
      keys: [
        ["↑↓←→", "Nudge 1px"],
        ["⇧ + arrows", "Nudge 10px"],
        ["Esc", "Deselect"],
      ],
    },
    {
      title: "View",
      keys: [
        ["⌘+ / ⌘−", "Zoom in / out"],
        ["⌘0", "Zoom to 100%"],
        ["⇧1", "Fit every frame"],
        ["⇧2", "Fit selection"],
      ],
    },
    {
      title: "Window",
      keys: [
        ["⌘K", "Search"],
        ["⌘I", "Chat"],
        ["⌘B", "Sidebar"],
        ["⌘⇧↑ / ⌘⇧↓", "Chat before / after"],
      ],
    },
  ]

  let open = $state(false)

  function onKey(e: KeyboardEvent) {
    if (open && e.key === "Escape") {
      e.stopPropagation()
      open = false
      return
    }
    if (e.key === "?" && !isTyping(e.target)) {
      e.preventDefault()
      open = !open
    }
  }

  onMount(() => {
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  })
</script>

<Presence when={open} name="dk-fade"
  >{#snippet children(attach)}<!-- svelte-ignore a11y_click_events_have_key_events --><div
      {@attach attach}
      role="dialog"
      tabindex={-1}
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      class="shortcuts-help-scope fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
      onclick={(e) => e.target === e.currentTarget && (open = false)}
    >
      <DitherFocusScope class="hardshell w-full max-w-md bg-card p-5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium">Keyboard shortcuts</span>
          <button
            type="button"
            class="flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Close"
            onclick={() => (open = false)}
          >
            <DitherIcon name="Close" size={14} strokeWidth={1.5} />
          </button>
        </div>
        <div class="mt-4 grid gap-5">
          {#each GROUPS as g (g.title)}<div>
              <div class="text-[11.5px] font-medium text-muted-foreground">{g.title}</div>
              <dl class="mt-2 grid gap-1.5">
                {#each g.keys as [k, label] (label)}<div class="flex items-center justify-between text-xs">
                    <dt class="text-muted-foreground">{label}</dt>
                    <dd
                      class="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground"
                    >
                      {k}
                    </dd>
                  </div>{/each}
              </dl>
            </div>{/each}
        </div>
        <p class="mt-5 text-[10px] text-muted-foreground">Press ? to toggle this panel</p>
      </DitherFocusScope>
    </div>{/snippet}</Presence
>
