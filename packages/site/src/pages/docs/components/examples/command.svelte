<script module lang="ts">
  import { DitherCommand } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCommand,
    title: "Command",
    studio: {
      group: "overlays",
      frame: { w: 320, h: 150 },
      controls: {
        placeholder: {},
        items: { kind: "list", demo: ["New artboard", "Export image", "Toggle theme", "Open settings"] },
      },
      model: { prop: "open", event: "close" },
    },
  })
</script>

<script lang="ts">
  import { onDestroy, onMount } from "svelte"
  import { DitherButton } from "@dither-kit"

  let open = $state(false)
  let ran = $state("none")
  const items = [
    { value: "new-artboard", label: "New artboard", group: "Studio", kbd: "N" },
    { value: "export-image", label: "Export image", group: "Studio", kbd: "⇧E" },
    { value: "open-docs", label: "Open docs", group: "Navigate" },
    { value: "open-studio", label: "Open studio", group: "Navigate" },
    { value: "toggle-theme", label: "Toggle theme", group: "Preferences" },
  ]
  // the hotkey stays yours
  function hotkey(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault()
      open = !open
    }
  }
  onMount(() => window.addEventListener("keydown", hotkey))
  onDestroy(() => window.removeEventListener("keydown", hotkey))
</script>

<div class="grid min-h-28 place-items-center gap-3">
  <DitherButton color="blue" class="px-3 py-1.5 text-[12px]" onclick={() => (open = true)}>Command (⌘K)</DitherButton>
  <p class="text-[10px] text-muted-foreground">last ran: {ran}</p>
  <!-- type to filter, the arrows walk, Enter runs, Escape leaves -->
  <DitherCommand {open} {items} onSelect={(v) => (ran = v)} onClose={() => (open = false)} />
</div>
