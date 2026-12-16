<script lang="ts">
  import { DitherAvatar, DitherButton, DitherSidebar, DitherSidebarGroup, DitherSidebarItem } from "@dither-kit"

  let dashCollapsed = $state(false)
  let dashActive = $state("Dashboard")
</script>

<div class="overflow-x-auto"
  ><div class="mx-auto flex h-96 min-w-[36rem] max-w-2xl overflow-hidden rounded-lg border border-border/60">
    <DitherSidebar
      modelValue={dashCollapsed}
      onUpdateModelValue={(v) => (dashCollapsed = v)}
      label="Dashboard nav"
      variant="washed"
      washColor="blue"
      toggle={false}
      >{#snippet header()}<div class="flex h-8 items-center gap-2 px-2.5">
          <span class="inline-block size-2.5 shrink-0 rounded-[2px] bg-foreground"></span>
          {#if !dashCollapsed}<span class="text-[12px] tracking-tight">acme.io</span>{/if}
        </div>{/snippet}{#snippet footer()}{#if !dashCollapsed}<div
            class="mb-2 rounded-md border border-border/60 bg-background/40 p-2.5"
            ><div class="text-[11px] text-foreground">Upgrade to pro</div><div
              class="mt-0.5 text-[10px] leading-relaxed text-muted-foreground">Unlock exports and presets.</div
            ><DitherButton class="mt-2 w-full py-1 text-[10px]" color="blue" variant="gradient">Upgrade</DitherButton
            ></div
          >{/if}<div class="flex items-center gap-2 border-t border-border/60 px-2 pt-2">
          <DitherAvatar name="Ada Byte" size={22} />
          {#if !dashCollapsed}<div class="min-w-0 leading-tight"
              ><div class="truncate text-[11px] text-foreground">Ada Byte</div><div
                class="truncate text-[10px] text-muted-foreground">ada@acme.io</div
              ></div
            >{/if}
        </div>{/snippet}<DitherSidebarGroup label="Main"
        ><DitherSidebarItem
          label="Dashboard"
          active={dashActive === "Dashboard"}
          onSelect={() => (dashActive = "Dashboard")}
        /><DitherSidebarItem
          label="Projects"
          badge={12}
          active={dashActive === "Projects"}
          onSelect={() => (dashActive = "Projects")}
        /><DitherSidebarItem
          label="Team"
          active={dashActive === "Team"}
          onSelect={() => (dashActive = "Team")}
        /><DitherSidebarItem
          label="Settings"
          active={dashActive === "Settings"}
          onSelect={() => (dashActive = "Settings")}
        /></DitherSidebarGroup
      ></DitherSidebar
    >
    <div class="flex min-w-0 flex-1 flex-col">
      <div class="flex h-10 items-center gap-2 border-b border-border/60 px-3">
        <button
          class="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          type="button"
          aria-label={dashCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!dashCollapsed}
          onclick={() => (dashCollapsed = !dashCollapsed)}
        >
          <span class="text-[12px] leading-none" aria-hidden="true">▤</span>
        </button>
        <nav class="flex items-center gap-1.5 text-[11px] text-muted-foreground" aria-label="Breadcrumb">
          <span>Home</span>
          <span aria-hidden="true">/</span>
          <span>Projects</span>
          <span aria-hidden="true">/</span>
          <span class="text-foreground">{dashActive}</span>
        </nav>
      </div>
      <div class="grid grid-cols-3 gap-3 p-4">
        {#each [["Revenue", "$12,480"], ["Active", "1,204"], ["Churn", "0.8%"]] as s}<div
            class="rounded-md border border-border/60 p-3"
            ><div class="text-[11px] text-muted-foreground">{s[0]}</div><div
              class="mt-1 text-[15px] tabular-nums text-foreground">{s[1]}</div
            ></div
          >{/each}
      </div>
      <div class="mx-4 mb-4 flex-1 rounded-md border border-dashed border-border/60" aria-hidden="true"></div>
    </div>
  </div></div
>
