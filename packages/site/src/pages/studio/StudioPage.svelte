<script lang="ts">
  // An agent app's window: the chat is a column of its own beside the
  // canvas, open from the start; the panel of properties and layers is the
  // canvas's other neighbour, open at first where the window is wide enough
  // for all four (1600px), then as the reader last left it.
  //
  // The Studio is a client application on a server-rendered page: the
  // server (and the first client render over its bytes) draws the window's
  // shell with nothing in it, and everything the browser holds (the
  // document, the kept panel, the hash's entry, the window's width) comes
  // in as it mounts.
  import { onMount, untrack } from "svelte"
  import { DitherClipboard, DitherIcon, DitherPoster } from "@dither-ui/kit"
  import { firstVisitTour, type GuideStop } from "@/pages/studio/guide"
  import { CHART_TYPES, type ChartType } from "@/shared/config"
  import { STORAGE_KEYS } from "@/shared/config/storage"
  import { readJson, writeJson } from "@/shared/lib/storage"
  import { modKey } from "@/shared/lib/keys"
  import { routePath } from "@/shared/lib/routes"
  import { installLongPress } from "@/shared/lib/long-press"
  import { addArtboard, editor } from "@/entities/editor/model/store.svelte"
  import { frame, stopInspecting } from "@/entities/editor/model/view"
  import { startHistory, stopHistory } from "@/entities/editor/model/history.svelte"
  import { watching } from "@/entities/editor/model/watch.svelte"
  import { addLaunchFilm } from "@/features/agent/film"
  import { forgetProject, openProject, stepChat } from "@/features/agent/chats.svelte"
  import { handoff } from "@/features/agent/handoff.svelte"
  import { installStudioAgentApi } from "@/features/agent/protocol"
  import type { AgentActivity } from "@/features/agent/tools"
  import ShortcutsHelp from "@/features/keyboard/ShortcutsHelp.svelte"
  import { usePanelShortcuts } from "@/features/keyboard/useShortcuts.svelte"
  import {
    activeProjectId,
    hydrate,
    importDocument,
    projects,
    startAutosave,
    stopAutosave,
  } from "@/features/persistence/persist.svelte"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import type { AgentPanelApi } from "@/widgets/agent"
  import Canvas from "@/widgets/canvas/Canvas.svelte"
  import DataEditor from "@/widgets/data-editor/DataEditor.svelte"
  import CanvasBar from "@/widgets/toolbar/CanvasBar.svelte"
  import type { ToolbarApi } from "@/widgets/toolbar"
  import Toolbar from "@/widgets/toolbar/Toolbar.svelte"
  import SearchPalette from "./ui/SearchPalette.svelte"
  import StudioGuide from "./ui/StudioGuide.svelte"
  import StudioPanel from "./ui/StudioPanel.svelte"
  import StudioSidebar from "./ui/StudioSidebar.svelte"
  import "./StudioPage.css"

  // Loaded the first time they are asked for, each its own chunk.
  const agentPanel = import("@/widgets/agent/AgentPanel.svelte")
  const exportDialog = () => import("@/features/export-code/ExportDialog.svelte")
  const videoDialog = () => import("@/features/export-video/VideoDialog.svelte")

  /** The narrowest window the editor opens in (an iPad on its side). */
  const EDITOR_WIDTH = 1024

  let exportOpen = $state(false)
  let videoOpen = $state(false)
  let sidebarOpen = $state(true)
  let libraryOpen = $state(false)
  let searchOpen = $state(false)
  let agentOpen = $state(true)
  // Shut until the mount knows the kept choice or the window's width; only
  // a change made after that is kept.
  let panelOpen = $state(false)
  const setPanelOpen = (v: boolean) => {
    if (v === panelOpen) return
    panelOpen = v
    writeJson(STORAGE_KEYS.panelOpen, v)
  }
  // The sidebar lists the project's chats whether or not the panel is open.
  watching(
    () => activeProjectId.value,
    (id) => id && openProject(id),
  )
  // A project deleted here (from the sidebar, the title bar or the agent)
  // takes its chats with it.
  let projectIds = projects.map((p) => p.id)
  watching(
    () => projects.map((p) => p.id),
    (now) => {
      for (const id of projectIds) if (!now.includes(id)) forgetProject(id)
      projectIds = now
    },
  )
  // The chat stays mounted: hiding its column keeps a turn running, and its
  // key on the title bar says what the agent is doing.
  let agentApi: AgentPanelApi | undefined
  let agentState = $state<AgentActivity>("idle")
  function onAgentActivity(a: AgentActivity) {
    // A turn that ends while the panel is closed leaves word on its key.
    agentState = a === "idle" && agentState !== "idle" && !agentOpen ? "unseen" : a
  }
  const locked = $derived(agentState === "working" || agentState === "waiting")
  watching(
    () => agentOpen,
    (v) => {
      if (!v) return
      if (agentState === "unseen") agentState = "idle"
      queueMicrotask(() => agentApi?.focus())
    },
  )
  /** Show the chat and put the cursor in its field (a chat picked, a new one). */
  function toChat() {
    agentOpen = true
    queueMicrotask(() => agentApi?.focus())
  }
  // A message asked at the selection on the canvas opens the agent, whose
  // panel sends it; so does picking frames for it.
  watching(
    () => handoff.asks.length + Number(handoff.picking),
    (n) => n > 0 && (agentOpen = true),
  )
  usePanelShortcuts({
    toggleChat: () => (agentOpen = !agentOpen),
    search: () => (searchOpen = !searchOpen),
    toggleSidebar: () => (sidebarOpen = !sidebarOpen),
    stepChat: (by) => {
      if (locked) return
      stepChat(by)
      toChat()
    },
  })

  let shell = $state<HTMLElement>()
  watching(
    () => panelOpen,
    () => stopInspecting(),
  )
  // Below 1280px the chat and the right column take turns beside the
  // canvas, so it keeps room for a frame: opening one puts the other away.
  const oneSide = () => window.matchMedia?.("(max-width: 1279px)").matches ?? false
  $effect(() => {
    if (panelOpen && untrack(oneSide)) agentOpen = false
  })
  watching(
    () => agentOpen,
    (open) => {
      if (!open || !oneSide()) return
      setPanelOpen(false)
      stopInspecting()
    },
  )
  // The Studio's own address, for a phone to carry to a wider screen. Read
  // where it is used, never on a server.
  const studioUrl = () => new URL(routePath("/studio"), location.href).href

  // The mascot's tour of the window: each stop opens its part and points at
  // it by the page's own refs. It runs once on a first visit, and again
  // from its key on the title bar.
  let toolbar: ToolbarApi | undefined
  let sidebar: HTMLElement | undefined
  let chat = $state<HTMLElement>()
  let side = $state<HTMLElement>()
  let tourOpen = $state(false)
  const tour: GuideStop[] = [
    {
      target: () => shell,
      line: `Hi. Let me fly you round the Studio. This is the canvas, where your frames live: scroll to pan, pinch or ${modKey("").trim()} scroll to zoom.`,
    },
    {
      // the canvas bar is a Presence: there is an element only while it shows
      target: () => shell?.querySelector(".canvas-bar") ?? null,
      line: "This bar works on what you pick: duplicate it, evolve it, export its code, a PNG or a video, or inspect it.",
    },
    {
      target: () => sidebar,
      show: () => (sidebarOpen = true),
      line: `Your projects and their chats are kept here. ${modKey("K")} finds any of them.`,
    },
    {
      target: () => chat,
      show: () => (agentOpen = true),
      line: "The chat. Your own coding agent answers here, signed in on your machine, and builds on the canvas for you.",
    },
    {
      target: () => (side?.isConnected ? side : null),
      show: () => setPanelOpen(true),
      line: "Pick a frame and its properties and layers open here.",
    },
    {
      target: () => toolbar?.guideKey,
      end: true,
      line: "That is the whole window. I live on this key whenever you want the tour again.",
    },
  ]
  function showAround() {
    writeJson(STORAGE_KEYS.guideSeen, true)
    tourOpen = true
  }

  // A project .json dropped anywhere on the studio loads like Open file.
  async function onDrop(e: DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer?.files?.[0]
    if (file && (file.type === "application/json" || file.name.endsWith(".json"))) await importDocument(file)
  }

  // The studio is a wide-screen, pointer + keyboard tool (layer rail,
  // inspector, shortcuts). Below lg we show a hint instead of a cramped,
  // broken layout (a server render knows no width: it draws the window, and
  // a narrow screen swaps it for the hint as it mounts).
  let isDesktop = $state(true)
  // A tablet held upright: the same screen on its side is wide enough, so
  // the hint says to turn it, not to find a laptop.
  let turnable = $state(false)
  const measure = () => {
    isDesktop = window.innerWidth >= EDITOR_WIDTH
    turnable = window.matchMedia("(pointer: coarse)").matches && Math.max(screen.width, screen.height) >= EDITOR_WIDTH
  }

  // Before the canvas mounts and measures itself (a parent's pre-effect
  // runs ahead of its children's mounts): a fresh document's frame is
  // placed on the canvas as it stands before it has measured, then framed
  // once it has.
  $effect.pre(() => untrack(mount))
  // The kept panel opens once the canvas has measured itself without it,
  // as the frame above is framed.
  onMount(() => {
    const keptPanel = readJson(STORAGE_KEYS.panelOpen)
    panelOpen = typeof keptPanel === "boolean" ? keptPanel : window.innerWidth >= 1600
  })
  function mount() {
    const fresh = hydrate()
    startAutosave()
    startHistory()
    // The agent protocol (window.ditherStudio, dither-studio:* DOM events,
    // the document mirror) opens with the studio and closes with it.
    const closeAgentApi = installStudioAgentApi()
    // Every right-click menu (the layer rows') opens on a long press too,
    // for a finger on an iPad, where WebKit fires no contextmenu.
    const closeLongPress = installLongPress()

    // Deep links from docs support canonical /studio#new/<type> and legacy
    // #/studio/new/<type>; both add once after history starts, then clean
    // the URL. #new/film builds the launch film: the kit's frames cut into
    // a film.
    const wanted = location.hash.match(/^(?:#new\/|#\/studio\/new\/)([a-z]+)/)?.[1]
    if (wanted && (CHART_TYPES as readonly string[]).includes(wanted)) {
      addArtboard(wanted as ChartType)
      window.history.replaceState(null, "", routePath("/studio"))
    } else if (wanted === "film") {
      addLaunchFilm()
      window.history.replaceState(null, "", routePath("/studio"))
    }

    measure()
    window.addEventListener("resize", measure)

    // A fresh document's frame was placed before the canvas measured
    // itself: once it has (the canvas mounts within this turn), frame it:
    // centred, and zoomed out when the canvas beside the chat is narrower
    // than the frame.
    let tourTimer: ReturnType<typeof setTimeout> | undefined
    queueMicrotask(() => {
      if (fresh && isDesktop && editor.artboards[0]) frame([editor.artboards[0]])
      if (isDesktop && firstVisitTour(readJson(STORAGE_KEYS.guideSeen))) tourTimer = setTimeout(showAround, 900)
    })

    return () => {
      clearTimeout(tourTimer)
      closeAgentApi()
      closeLongPress()
      stopAutosave()
      stopHistory()
      window.removeEventListener("resize", measure)
    }
  }
</script>

{#if isDesktop}
  <!-- An agent app's window: the title bar across the top; under it the
       sidebar (projects and their chats), the chat, the canvas in its
       shell, and the panel of properties and layers. -->
  <div
    class="studio-page-scope studio bg-background font-mono text-[13px] text-foreground antialiased"
    class:is-folded={!sidebarOpen}
    class:no-chat={!agentOpen}
    class:no-panel={!panelOpen}
    role="presentation"
    ondragover={(e) => e.preventDefault()}
    ondrop={(e) => void onDrop(e)}
  >
    <!-- The title bar first: Tab reads it before the sidebar and the canvas. -->
    <Toolbar
      ref={(api) => (toolbar = api)}
      {sidebarOpen}
      onUpdateSidebarOpen={(v) => (sidebarOpen = v)}
      chatOpen={agentOpen}
      onUpdateChatOpen={(v) => (agentOpen = v)}
      {panelOpen}
      onUpdatePanelOpen={setPanelOpen}
      {libraryOpen}
      onUpdateLibraryOpen={(v) => (libraryOpen = v)}
      {agentState}
      onGuide={showAround}
    />
    <!-- The page's name, for a reader: the title bar shows the project's. -->
    <h1 class="sr-only">Studio</h1>
    <StudioSidebar
      ref={(el) => (sidebar = el)}
      show={sidebarOpen}
      {locked}
      onLibrary={() => (libraryOpen = true)}
      onAgent={toChat}
      onSearch={() => (searchOpen = true)}
    />

    <section
      style:display={agentOpen ? undefined : "none"}
      bind:this={chat}
      class="studio-chat flat-shell"
      aria-label="Chat"
    >
      {#await agentPanel then { default: AgentPanel }}
        <AgentPanel
          ref={(api: AgentPanelApi) => (agentApi = api)}
          onClose={() => (agentOpen = false)}
          onActivity={onAgentActivity}
        />
      {/await}
    </section>

    <main bind:this={shell} class="studio-canvas hardshell" aria-label="Canvas">
      <Canvas />
      <CanvasBar onExport={() => (exportOpen = true)} onVideo={() => (videoOpen = true)} />
      <DataEditor />
    </main>

    {#if panelOpen}
      <aside bind:this={side} class="studio-side flat-shell" aria-label="Properties and layers">
        <StudioPanel />
      </aside>
    {/if}

    <SearchPalette
      open={searchOpen}
      {locked}
      onClose={() => (searchOpen = false)}
      onAgent={toChat}
      onLibrary={() => (libraryOpen = true)}
    />
    {#if exportOpen}
      {#await exportDialog() then { default: ExportDialog }}
        <ExportDialog open={exportOpen} onClose={() => (exportOpen = false)} />
      {/await}
    {/if}
    {#if videoOpen}
      {#await videoDialog() then { default: VideoDialog }}
        <VideoDialog open={videoOpen} onClose={() => (videoOpen = false)} />
      {/await}
    {/if}
    <ShortcutsHelp />
    <StudioGuide open={tourOpen} stops={tour} onClose={() => (tourOpen = false)} />
  </div>
{:else}
  <!-- Small screens: the editor needs a desktop, so guide instead of
       breaking: a still print of the kit, why, and the link to carry to a
       wider screen (copied in one tap), the docs beside it. -->
  <main
    class="flex min-h-dvh flex-col items-center justify-center gap-5 bg-background px-6 py-10 text-center font-mono text-foreground antialiased"
  >
    <div class="aspect-[4/3] w-full max-w-xs overflow-hidden rounded-2xl" aria-hidden="true">
      <DitherPoster seed={5} cell={4} paused />
    </div>
    <Mascot size={44} alive class="mt-2 text-foreground" />
    <h1 class="text-xl tracking-tight">The Studio is best on a desktop</h1>
    <p class="max-w-xs text-[13px] leading-relaxed text-muted-foreground [text-wrap:pretty]">
      It is an infinite canvas with a layer rail, an inspector and keyboard shortcuts, made for a wide screen and a
      pointer. {turnable
        ? "Turn the screen on its side to open it here."
        : "Send yourself the link and pick it up on a laptop."}
    </p>
    <div class="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-[12px]">
      <DitherClipboard value={studioUrl()}>
        {#snippet children(scope)}
          <button type="button" class="key-chrome inline-flex h-10 items-center gap-2 px-5 font-medium">
            <DitherIcon name={scope.copied ? "Check" : "Copy"} size={13} strokeWidth={1.5} />
            {scope.copied ? "Link copied" : "Copy the Studio link"}
          </button>
        {/snippet}
      </DitherClipboard>
      <a
        href={routePath("/docs")}
        class="-my-1 py-1 text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
      >
        Browse the docs
      </a>
    </div>
  </main>
{/if}
