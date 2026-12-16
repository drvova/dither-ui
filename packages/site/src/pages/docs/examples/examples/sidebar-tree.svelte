<script lang="ts">
  import { DitherSidebar, DitherSidebarItem, DitherSidebarSub } from "@dither-kit"

  const treeOpen = $state<Record<string, boolean>>({
    src: true,
    components: true,
    charts: false,
    lib: false,
    public: false,
  })
  let treeActive = $state("DitherSidebar.svelte")
  const treeAll = (open: boolean) => Object.keys(treeOpen).forEach((k) => (treeOpen[k] = open))
</script>

<div class="overflow-x-auto"
  ><div class="mx-auto flex h-96 min-w-[36rem] max-w-2xl overflow-hidden rounded-lg border border-border/60 bg-card/20">
    <DitherSidebar
      class="w-60 border-r border-border/60"
      label="File explorer"
      collapse="none"
      density="compact"
      variant="inset"
      >{#snippet header()}<div class="flex h-8 items-center justify-between px-2.5">
          <span class="text-[11px] text-muted-foreground">Explorer</span>
          <span class="flex gap-1">
            <button
              class="grid size-5 place-items-center rounded text-[10px] text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
              type="button"
              aria-label="Expand all folders"
              onclick={() => treeAll(true)}
            >
              +
            </button>
            <button
              class="grid size-5 place-items-center rounded text-[10px] text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
              type="button"
              aria-label="Collapse all folders"
              onclick={() => treeAll(false)}
            >
              −
            </button>
          </span>
        </div>{/snippet}<DitherSidebarSub
        modelValue={treeOpen.src}
        onUpdateModelValue={(v) => (treeOpen.src = v)}
        label="src"
        ><DitherSidebarSub
          modelValue={treeOpen.components}
          onUpdateModelValue={(v) => (treeOpen.components = v)}
          label="components"
          ><DitherSidebarItem
            label="DitherSidebar.svelte"
            active={treeActive === "DitherSidebar.svelte"}
            onSelect={() => (treeActive = "DitherSidebar.svelte")}
          /><DitherSidebarItem
            label="DitherButton.svelte"
            active={treeActive === "DitherButton.svelte"}
            onSelect={() => (treeActive = "DitherButton.svelte")}
          /><DitherSidebarItem
            label="DitherInput.svelte"
            active={treeActive === "DitherInput.svelte"}
            onSelect={() => (treeActive = "DitherInput.svelte")}
          /></DitherSidebarSub
        ><DitherSidebarSub modelValue={treeOpen.charts} onUpdateModelValue={(v) => (treeOpen.charts = v)} label="charts"
          ><DitherSidebarItem
            label="AreaChart.svelte"
            active={treeActive === "AreaChart.svelte"}
            onSelect={() => (treeActive = "AreaChart.svelte")}
          /><DitherSidebarItem
            label="Sparkline.svelte"
            active={treeActive === "Sparkline.svelte"}
            onSelect={() => (treeActive = "Sparkline.svelte")}
          /></DitherSidebarSub
        ><DitherSidebarSub modelValue={treeOpen.lib} onUpdateModelValue={(v) => (treeOpen.lib = v)} label="lib"
          ><DitherSidebarItem
            label="palette.ts"
            active={treeActive === "palette.ts"}
            onSelect={() => (treeActive = "palette.ts")}
          /><DitherSidebarItem
            label="pixel.ts"
            active={treeActive === "pixel.ts"}
            onSelect={() => (treeActive = "pixel.ts")}
          /></DitherSidebarSub
        ><DitherSidebarItem
          label="index.ts"
          active={treeActive === "index.ts"}
          onSelect={() => (treeActive = "index.ts")}
        /></DitherSidebarSub
      ><DitherSidebarSub modelValue={treeOpen.public} onUpdateModelValue={(v) => (treeOpen.public = v)} label="public"
        ><DitherSidebarItem
          label="faces.webp"
          active={treeActive === "faces.webp"}
          onSelect={() => (treeActive = "faces.webp")}
        /><DitherSidebarItem
          label="sprites.webp"
          active={treeActive === "sprites.webp"}
          onSelect={() => (treeActive = "sprites.webp")}
        /></DitherSidebarSub
      ></DitherSidebar
    >
    <div class="flex min-w-0 flex-1 flex-col">
      <div class="flex h-9 items-center border-b border-border/60 px-3 text-[11px] text-muted-foreground">
        <span class="text-foreground">{treeActive}</span>
      </div>
      <div class="grid flex-1 gap-1.5 p-4" aria-hidden="true">
        {#each [66.67, 91.67, 75, 83.33, 50, 80, 66.67, 33.33] as w}<div
            class="h-2 rounded-sm bg-border/40"
            style:width={`${w}%`}
          ></div>{/each}
      </div>
    </div>
  </div></div
>
