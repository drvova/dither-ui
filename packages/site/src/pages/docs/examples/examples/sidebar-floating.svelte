<script lang="ts">
  import { DitherAvatar, DitherInput, DitherSidebar, DitherSidebarGroup, DitherSidebarItem } from "@dither-kit"

  const FAVORITES = [
    "Print run planning & schedule",
    "Zine layouts & paste-ups",
    "Palette research notebook",
    "Client proofs & feedback",
  ]
  let floatCollapsed = $state(false)
  let floatActive = $state("Home")
  let favActive = $state("")

  // a long label truncates
</script>

<div class="relative mx-auto h-96 max-w-2xl overflow-hidden rounded-lg border border-border/60 bg-card/20"
  ><div class="absolute inset-0 grid place-items-center text-[12px] text-muted-foreground" aria-hidden="true">
    Canvas
  </div><DitherSidebar
    class="relative h-[calc(100%-1rem)]"
    modelValue={floatCollapsed}
    onUpdateModelValue={(v) => (floatCollapsed = v)}
    label="Workspace nav"
    variant="floating"
    >{#snippet header()}<button
        class="flex w-full items-center gap-2 rounded-md border border-border/60 bg-background/40 p-1.5 text-left transition-colors hover:bg-card"
        type="button"
        aria-label="Switch workspace"
      >
        <DitherAvatar name="Acme Inc" size={22} color="blue" />
        {#if !floatCollapsed}<span class="min-w-0 flex-1 leading-tight"
            ><span class="block truncate text-[11px] text-foreground">Acme Inc</span><span
              class="block truncate text-[9px] text-muted-foreground">Enterprise</span
            ></span
          >{/if}
        {#if !floatCollapsed}<span class="text-[10px] text-muted-foreground" aria-hidden="true">⇅</span>{/if}
      </button>{#if !floatCollapsed}<DitherInput
          class="mt-2 w-full text-[11px]"
          placeholder="Search…"
        />{/if}{/snippet}{#snippet footer()}<div class="flex items-center gap-2 border-t border-border/60 px-2 pt-2">
        <DitherAvatar name="Juno Bit" size={22} color="green" />
        {#if !floatCollapsed}<div class="min-w-0 leading-tight"
            ><div class="truncate text-[11px] text-foreground">Juno Bit</div><div
              class="truncate text-[10px] text-muted-foreground">juno@acme.io</div
            ></div
          >{/if}
      </div>{/snippet}<DitherSidebarItem
      label="Assistant"
      color="purple"
      active={floatActive === "Assistant"}
      onSelect={() => (floatActive = "Assistant")}
    /><DitherSidebarItem
      label="Home"
      active={floatActive === "Home"}
      onSelect={() => (floatActive = "Home")}
    /><DitherSidebarItem
      label="Inbox"
      badge={10}
      active={floatActive === "Inbox"}
      onSelect={() => (floatActive = "Inbox")}
    /><DitherSidebarGroup label="Favorites"
      >{#each FAVORITES as f}<DitherSidebarItem
          label={f}
          active={favActive === f}
          onSelect={() => {
            favActive = f
            floatActive = ""
          }}
        />{/each}</DitherSidebarGroup
    ></DitherSidebar
  ></div
>
