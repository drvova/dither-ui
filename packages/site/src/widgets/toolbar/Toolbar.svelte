<!-- The Studio's title bar, across the window: the sidebar's key and the
  history on the left, the project (its menu) in the middle, the library,
  the chat's column, the panel of properties and layers and the mascot's
  tour on the right. -->
<script lang="ts">
  import { DitherAlertDialog, DitherIcon } from "@dither-ui/kit"
  import Presence from "@dither-ui/kit/svelte/runtime/Presence.svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { onMount } from "svelte"
  import type { ArtboardKind } from "@/entities/artboard"
  import { COMPONENT_REGISTRY, type ComponentEntry, type ComponentGroup, SIMPLE_WIDGET_KINDS } from "@/entities/widget"
  import { history, redo, undo } from "@/entities/editor/model/history.svelte"
  import { addArtboard, addComponentArtboard, addScreenArtboard } from "@/entities/editor/model/store.svelte"
  import { watching } from "@/entities/editor/model/watch.svelte"
  import type { AgentActivity } from "@/features/agent/tools"
  import {
    activeProjectId,
    activeProjectName,
    createProject,
    deleteProject,
    deleteWarning,
    exportDocument,
    importDocument,
    projects,
    renameProject,
    switchProject,
  } from "@/features/persistence/persist.svelte"
  import { addArtboardFromPreset, presets } from "@/features/presets/presets.svelte"
  import { CHART_TYPES } from "@/shared/config"
  import { focusBack, focusOnOpen } from "@/shared/lib/hand"
  import { focusFirstMenuItem, menuKeydown } from "@/shared/lib/menu"
  import { useTheme } from "@/shared/lib/useTheme.svelte"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import type { ToolbarProps } from "./props"
  import "./tool.css"
  import "./Toolbar.css"

  let {
    sidebarOpen,
    chatOpen,
    panelOpen,
    libraryOpen,
    agentState,
    onUpdateSidebarOpen,
    onUpdateChatOpen,
    onUpdatePanelOpen,
    onUpdateLibraryOpen,
    onGuide,
    ref,
  }: ToolbarProps = $props()

  const AGENT_SAYS: Record<AgentActivity, string> = {
    idle: "Chat",
    working: "Chat, the agent is working",
    waiting: "Chat, the agent is waiting for you",
    unseen: "Chat, the agent finished",
  }
  const GROUPS: { id: ComponentGroup; label: string }[] = [
    { id: "inputs", label: "Inputs" },
    { id: "navigation", label: "Navigation" },
    { id: "display", label: "Display" },
    { id: "overlays", label: "Overlays" },
    { id: "structure", label: "Structure" },
  ]

  // The tour's last stop points at its own key.
  let guideKey: HTMLButtonElement | null = $state(null)
  // svelte-ignore state_referenced_locally
  ref?.({
    get guideKey() {
      return guideKey
    },
  })
  const theme = useTheme()
  const setLibraryOpen = (v: boolean) => onUpdateLibraryOpen?.(v)
  let projectOpen = $state(false)
  let query = $state("")
  let searchRef: HTMLInputElement | undefined = $state()
  let fileInput: HTMLInputElement | undefined = $state()
  const matches = (entry: ComponentEntry) =>
    !query.trim() || `${entry.label} ${entry.is}`.toLowerCase().includes(query.trim().toLowerCase())
  const grouped = $derived(
    GROUPS.map((group) => ({
      ...group,
      items: COMPONENT_REGISTRY.filter((entry) => entry.group === group.id && matches(entry)),
    })).filter((group) => group.items.length),
  )

  // The library is a dialog: its search focused on open (the panel itself
  // when a finger opened it, so no on-screen keyboard covers it), focus back
  // on its key when it closes with focus inside it (or nowhere; unringed
  // after a touch), Escape anywhere in it.
  let libraryKey: HTMLButtonElement | undefined = $state()
  let libraryPanel: HTMLDivElement | undefined = $state()
  watching(
    () => libraryOpen,
    (open) => {
      if (open) queueMicrotask(() => (focusOnOpen() ? searchRef : libraryPanel)?.focus())
      else {
        query = ""
        queueMicrotask(() => {
          const a = document.activeElement
          if (!a || a === document.body || libraryPanel?.contains(a)) focusBack(libraryKey)
        })
      }
    },
  )
  // Naming happens inline in the menu (no browser prompt): the row becomes a
  // field, Enter commits, Escape backs out. Deleting asks through the kit's
  // alert dialog.
  let naming = $state<"new" | "rename" | null>(null)
  let draft = $state("")
  let nameInput: HTMLInputElement | undefined = $state()
  const closeMenus = () => {
    setLibraryOpen(false)
    projectOpen = false
    naming = null
  }
  // The project menu is a real menu: first item focused on open, focus back
  // on the trigger when it closes, arrow keys between items.
  let projectTrigger: HTMLButtonElement | undefined = $state()
  let projectMenu: HTMLDivElement | undefined = $state()
  watching(
    () => projectOpen,
    (open) => {
      if (open) queueMicrotask(() => focusFirstMenuItem(projectMenu ?? null))
      // The leave transition keeps the menu in the DOM for a beat, so "focus is
      // still on a menu item" counts as orphaned too.
      else
        queueMicrotask(() => {
          const a = document.activeElement
          if (!a || a === document.body || a.closest("[role=menu]")) focusBack(projectTrigger)
        })
    },
  )
  // Menus dismiss like menus: Escape anywhere, or a pointer landing outside the toolbar.
  let rootEl: HTMLElement | undefined = $state()
  const onWindowKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && (libraryOpen || projectOpen)) closeMenus()
  }
  const onWindowDown = (e: PointerEvent) => {
    if ((libraryOpen || projectOpen) && e.target instanceof Node && !rootEl?.contains(e.target)) closeMenus()
  }
  onMount(() => {
    window.addEventListener("keydown", onWindowKey)
    window.addEventListener("pointerdown", onWindowDown)
    return () => {
      window.removeEventListener("keydown", onWindowKey)
      window.removeEventListener("pointerdown", onWindowDown)
    }
  })
  const add = (kind: ArtboardKind) => {
    addArtboard(kind)
    closeMenus()
  }
  const addComponent = (entry: ComponentEntry) => {
    addComponentArtboard(entry)
    closeMenus()
  }
  const addScreen = () => {
    addScreenArtboard()
    closeMenus()
  }
  function startNaming(mode: "new" | "rename") {
    draft = mode === "rename" ? activeProjectName() : `Project ${projects.length + 1}`
    naming = mode
    queueMicrotask(() => nameInput?.select())
  }
  function commitName() {
    const name = draft.trim()
    if (name) {
      if (naming === "new") createProject(name)
      else renameProject(activeProjectId.value, name)
    }
    closeMenus()
  }
  let confirmDelete = $state(false)
  function removeProject() {
    closeMenus()
    confirmDelete = true
  }
  function doDelete() {
    deleteProject(activeProjectId.value)
    confirmDelete = false
  }
  async function openFile(e: Event) {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    if (file) await importDocument(file)
    input.value = ""
  }
</script>

<header bind:this={rootEl} class="toolbar-scope bar">
  <div class="flex items-center gap-0.5 justify-self-start">
    <button
      type="button"
      class="tool"
      aria-pressed={sidebarOpen}
      aria-label={sidebarOpen ? "Hide the sidebar" : "Show the sidebar"}
      title={sidebarOpen ? "Hide the sidebar" : "Show the sidebar"}
      onclick={() => onUpdateSidebarOpen?.(!sidebarOpen)}
    >
      <DitherIcon name="Sidebar" size={15} strokeWidth={1.5} />
    </button>
    <button
      type="button"
      aria-label="Undo"
      title="Undo (⌘Z)"
      disabled={!history.canUndo}
      class="tool"
      onclick={() => undo()}
    >
      <DitherIcon name="Undo" size={15} strokeWidth={1.5} />
    </button>
    <button
      type="button"
      aria-label="Redo"
      title="Redo (⌘⇧Z)"
      disabled={!history.canRedo}
      class="tool"
      onclick={() => redo()}
    >
      <DitherIcon name="Redo" size={15} strokeWidth={1.5} />
    </button>
  </div>
  <div class="relative justify-self-center">
    <button
      bind:this={projectTrigger}
      type="button"
      aria-haspopup="menu"
      aria-expanded={projectOpen}
      class="project"
      onclick={() => {
        projectOpen = !projectOpen
        setLibraryOpen(false)
      }}
    >
      <span class="truncate">{activeProjectName()}</span><DitherIcon name="ChevronDown" size={12} strokeWidth={1.5} />
    </button>
    <Presence when={projectOpen} name="pop"
      >{#snippet children(attach)}<div
          {@attach attach}
          bind:this={projectMenu}
          role="menu"
          tabindex={-1}
          class="rim absolute left-1/2 top-full z-40 mt-1 w-56 -translate-x-1/2 rounded-2xl bg-card p-1 shadow-[0_8px_24px_rgba(0,0,0,0.32)]"
          onkeydown={menuKeydown}
        >
          {#each projects as project (project.id)}<button
              type="button"
              role="menuitem"
              class={cn(
                "flex w-full rounded-md px-2 py-1.5 text-left text-xs",
                project.id === activeProjectId.value
                  ? "ring-on"
                  : "text-muted-foreground hover:bg-background hover:text-foreground",
              )}
              onclick={() => {
                switchProject(project.id)
                closeMenus()
              }}>{project.name}</button
            >{/each}
          <div class="my-1 h-px bg-border"></div>
          {#if naming}<form
              class="px-1 py-1"
              onsubmit={(e) => {
                e.preventDefault()
                commitName()
              }}
            >
              <input
                bind:this={nameInput}
                value={draft}
                type="text"
                aria-label={naming === "new" ? "New project name" : "Project name"}
                placeholder="Project name"
                class="h-7 w-full rounded-md border border-edge bg-background px-2 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
                oninput={(e) => (draft = e.currentTarget.value)}
                onkeydown={(e) => {
                  // On the field itself: Escape backs out of naming and goes
                  // no further, so the menu stays open.
                  if (e.key !== "Escape") return
                  e.stopPropagation()
                  naming = null
                }}
              />
            </form>{:else}<button type="button" role="menuitem" class="menu-row" onclick={() => startNaming("new")}
              >New project</button
            ><button type="button" role="menuitem" class="menu-row" onclick={() => startNaming("rename")}
              >Rename</button
            >{/if}
          <button
            type="button"
            role="menuitem"
            class="menu-row"
            onclick={() => {
              exportDocument()
              closeMenus()
            }}>Save to file</button
          >
          <button
            type="button"
            role="menuitem"
            class="menu-row"
            onclick={() => {
              fileInput?.click()
              closeMenus()
            }}>Open file</button
          >
          <div class="my-1 h-px bg-border"></div>
          <button type="button" role="menuitem" class="menu-row text-destructive" onclick={removeProject}
            >Delete project</button
          >
        </div>{/snippet}</Presence
    >
  </div>

  <div class="flex items-center gap-0.5 justify-self-end">
    <div class="relative mr-1">
      <button
        bind:this={libraryKey}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={libraryOpen}
        class="key-chrome flex h-8 items-center gap-2 px-3.5 text-[12px] font-medium transition-[filter,scale] active:scale-[0.96]"
        onclick={() => {
          setLibraryOpen(!libraryOpen)
          projectOpen = false
        }}
      >
        <DitherIcon name="Plus" size={14} strokeWidth={1.5} />Library
      </button>
      <Presence when={libraryOpen} name="pop"
        >{#snippet children(attach)}<div
            {@attach attach}
            bind:this={libraryPanel}
            role="dialog"
            tabindex={-1}
            aria-label="Component library"
            onkeydown={(e) => e.key === "Escape" && setLibraryOpen(false)}
            class="absolute right-0 top-full z-40 mt-2 flex max-h-[min(72dvh,640px)] w-[420px] flex-col overflow-hidden rim rounded-2xl bg-card shadow-[0_12px_36px_rgba(0,0,0,0.38)]"
          >
            <label class="border-b border-border/60 p-2"
              ><span class="sr-only">Search components</span><input
                bind:this={searchRef}
                value={query}
                type="search"
                name="component-search"
                placeholder="Search {COMPONENT_REGISTRY.length} components…"
                class="h-9 w-full rounded-md border border-edge bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
                oninput={(e) => (query = e.currentTarget.value)}
              /></label
            >
            <div class="overflow-y-auto p-2">
              {#if !query}<section class="mb-3">
                  <p class="library-label">Canvas</p>
                  <div class="grid grid-cols-3 gap-1">
                    {#each CHART_TYPES as type (type)}<button
                        type="button"
                        class="library-item capitalize"
                        onclick={() => add(type)}>{type} chart</button
                      >{/each}{#each SIMPLE_WIDGET_KINDS as type (type)}<button
                        type="button"
                        class="library-item capitalize"
                        onclick={() => add(type)}>{type}</button
                      >{/each}<button type="button" class="library-item" onclick={addScreen}>Screen</button>
                  </div>
                </section>{/if}{#each grouped as group (group.id)}<section class="mb-3 last:mb-0">
                  <p class="library-label">{group.label}</p>
                  <div class="grid grid-cols-2 gap-1">
                    {#each group.items as entry (entry.is)}<button
                        type="button"
                        class="library-item text-left"
                        onclick={() => addComponent(entry)}
                        ><span class="block truncate text-foreground">{entry.label}</span><span
                          class="block truncate text-[9px] text-muted-foreground">{entry.is}</span
                        ></button
                      >{/each}
                  </div>
                </section>{/each}{#if presets.length && !query}<section>
                  <p class="library-label">Presets</p>
                  {#each presets as preset (preset.name)}<button
                      type="button"
                      class="library-item w-full text-left"
                      onclick={() => {
                        addArtboardFromPreset(preset)
                        closeMenus()
                      }}>{preset.name}</button
                    >{/each}
                </section>{/if}{#if !grouped.length}<p class="px-2 py-8 text-center text-xs text-muted-foreground">
                  No components match “{query}”.
                </p>{/if}
            </div>
          </div>{/snippet}</Presence
      >
    </div>
    <button
      type="button"
      aria-label="Toggle the chat ({AGENT_SAYS[agentState ?? 'idle']})"
      aria-pressed={chatOpen}
      title="{AGENT_SAYS[agentState ?? 'idle']} (⌘I)"
      class="tool wide"
      onclick={() => onUpdateChatOpen?.(!chatOpen)}
      ><span class="agent-key"
        ><DitherIcon name="Bot" size={15} strokeWidth={1.5} />{#if agentState && agentState !== "idle"}<span
            class="agent-dot"
            data-state={agentState}
            aria-hidden="true"
          ></span>{/if}</span
      >Chat</button
    >
    <button
      type="button"
      aria-label="Toggle properties and layers"
      aria-pressed={panelOpen}
      title="Properties and layers"
      class="tool"
      onclick={() => onUpdatePanelOpen?.(!panelOpen)}
    >
      <DitherIcon name="Sliders" size={15} strokeWidth={1.5} />
    </button>
    <button
      bind:this={guideKey}
      type="button"
      aria-label="Show me around"
      title="Show me around"
      class="tool"
      onclick={() => onGuide?.()}
    >
      <Mascot size={16} />
    </button>
    <button
      type="button"
      aria-label={theme.dark ? "Use light theme" : "Use dark theme"}
      class="tool"
      onclick={theme.toggle}
    >
      <DitherIcon name={theme.dark ? "Sun" : "Moon"} size={15} strokeWidth={1.5} />
    </button>
  </div>

  <input
    bind:this={fileInput}
    type="file"
    accept="application/json"
    name="open-project"
    aria-label="Project file"
    class="hidden"
    onchange={openFile}
  />
  <DitherAlertDialog
    open={confirmDelete}
    title="Delete project?"
    description={deleteWarning(activeProjectId.value)}
    confirmLabel="Delete"
    danger
    onConfirm={doDelete}
    onCancel={() => (confirmDelete = false)}
  />
</header>
