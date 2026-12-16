<!-- The Studio's sidebar, an agent app's: what to start (a chat, a search, a
  frame), then the projects, the open one unfolded into its chats (pinned,
  then by the day each last moved), every row with its own menu; the tools
  your agent built; the way home and to the docs at the foot. -->
<script lang="ts">
  import { DitherAlertDialog, DitherAvatar, DitherIcon } from "@dither-ui/kit"
  import { onMount } from "svelte"
  import {
    agoOf,
    chatGroups,
    type ChatMeta,
    chats,
    newChat,
    openChat,
    pinChat,
    removeChat,
    renameChat,
  } from "@/features/agent/chats.svelte"
  import { built, removeBuilt } from "@/features/agent/dither.svelte"
  import {
    activeProjectId,
    createProject,
    deleteProject,
    deleteWarning,
    duplicateProject,
    type ProjectMeta,
    projects,
    renameProject,
    switchProject,
  } from "@/features/persistence/persist.svelte"
  import { modKey } from "@/shared/lib/keys"
  import { routePath } from "@/shared/lib/routes"
  import BrandMark from "@/shared/ui/BrandMark.svelte"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import type { RowAction } from "./row-menu"
  import RowMenu from "./RowMenu.svelte"
  import "./StudioSidebar.css"

  let {
    locked,
    show = true,
    onLibrary,
    onAgent,
    onSearch,
    ref,
  }: {
    /** A turn is running: the chat and the project stay put until it ends. */
    locked: boolean
    /** Whether it shows: folded away it stays mounted. */
    show?: boolean
    onLibrary?: () => void
    onAgent?: () => void
    onSearch?: () => void
    /** The sidebar's own element, for the tour to point at. */
    ref?: (el: HTMLElement) => void
  } = $props()

  let now = $state(Date.now())
  // The tools a harness built are read from storage as their module loads,
  // which a server render has none of: listed once the page has mounted.
  let mounted = $state(false)
  // A server render knows no keyboard: it writes the shortcut as most do,
  // and an Apple one corrects it as the page mounts.
  let searchKey = $state(modKey("K", false))
  let root: HTMLElement | undefined = $state()
  onMount(() => {
    mounted = true
    searchKey = modKey("K")
    if (root) ref?.(root)
    const tick = setInterval(() => (now = Date.now()), 60_000)
    return () => clearInterval(tick)
  })

  const groups = $derived(chatGroups(chats.list, now))
  let toolsOpen = $state(false)

  function startChat() {
    if (locked) return
    newChat()
    onAgent?.()
  }
  function pickChat(id: string) {
    if (locked && id !== chats.active) return
    openChat(id)
    onAgent?.()
  }
  function pickProject(id: string) {
    if (locked && id !== activeProjectId.value) return
    switchProject(id)
  }

  // Naming in place: the row becomes a field, Enter or leaving it keeps the
  // name, Escape backs out.
  let naming = $state<{ kind: "project" | "chat"; id: string } | null>(null)
  let draft = $state("")
  let field: HTMLInputElement | undefined = $state()
  function startNaming(kind: "project" | "chat", id: string, name: string) {
    naming = { kind, id }
    draft = name
    queueMicrotask(() => field?.select())
  }
  function commitName() {
    const n = naming
    if (!n) return
    if (n.kind === "project") renameProject(n.id, draft)
    else renameChat(n.id, draft)
    naming = null
  }
  const isNaming = (kind: "project" | "chat", id: string) => naming?.kind === kind && naming?.id === id
  const backOut = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return
    e.stopPropagation()
    e.preventDefault()
    naming = null
  }

  let doomed = $state<ProjectMeta | null>(null)
  function confirmDelete() {
    const p = doomed
    if (p) deleteProject(p.id)
    doomed = null
  }

  const projectActions = (p: ProjectMeta): RowAction[] => [
    { label: "Rename", run: () => startNaming("project", p.id, p.name) },
    { label: "Duplicate", run: () => duplicateProject(p.id), disabled: locked },
    { label: "Delete project", run: () => (doomed = p), danger: true, disabled: locked },
  ]
  const chatActions = (c: ChatMeta): RowAction[] => [
    { label: "Rename", run: () => startNaming("chat", c.id, c.title) },
    { label: c.pinned ? "Unpin" : "Pin", run: () => pinChat(c.id, !c.pinned) },
    {
      label: "Delete chat",
      run: () => removeChat(c.id),
      danger: true,
      disabled: locked && c.id === chats.active,
    },
  ]
</script>

<aside
  bind:this={root}
  class="studio-sidebar-scope side"
  aria-label="Projects and chats"
  style:display={show ? undefined : "none"}
>
  <div class="nav">
    <button
      type="button"
      class="nav-row is-primary"
      disabled={locked}
      title={locked ? "Stop the turn to start a new chat" : "New chat"}
      onclick={startChat}
      ><DitherIcon name="Edit" size={14} strokeWidth={1.5} /><span class="row-label">New chat</span></button
    >
    <button type="button" class="nav-row" title="Search chats, projects and frames" onclick={() => onSearch?.()}
      ><DitherIcon name="Search" size={14} strokeWidth={1.5} /><span class="row-label">Search</span><kbd
        class="row-label hint">{searchKey}</kbd
      ></button
    >
    <button type="button" class="nav-row" onclick={() => onLibrary?.()}
      ><DitherIcon name="Plus" size={14} strokeWidth={1.5} /><span class="row-label">Add a frame</span></button
    >
  </div>

  <section class="group projects" aria-labelledby="side-projects">
    <div class="group-head">
      <h2 id="side-projects" class="group-label">Projects</h2>
      <button
        type="button"
        class="group-key"
        aria-label="New project"
        title="New project"
        disabled={locked}
        onclick={() => createProject(`Project ${projects.length + 1}`)}
      >
        <DitherIcon name="Plus" size={13} strokeWidth={1.5} />
      </button>
    </div>
    <ul class="list">
      {#each projects as p (p.id)}<li class="project">
          <div class="has-menu row-wrap">
            {#if isNaming("project", p.id)}<form
                class="naming"
                onsubmit={(e) => {
                  e.preventDefault()
                  commitName()
                }}
              >
                <DitherAvatar name={p.name} size={16} grid={6} cellPx={1} animate={false} /><input
                  bind:this={field}
                  value={draft}
                  oninput={(e) => (draft = e.currentTarget.value)}
                  type="text"
                  name="project-name"
                  aria-label="Project name"
                  class="name-field"
                  onblur={commitName}
                  onkeydown={backOut}
                />
              </form>{:else}<button
                type="button"
                class="nav-row project-row"
                aria-current={p.id === activeProjectId.value ? "page" : undefined}
                aria-expanded={p.id === activeProjectId.value}
                disabled={locked && p.id !== activeProjectId.value}
                title={locked && p.id !== activeProjectId.value ? "Stop the turn to switch projects" : p.name}
                onclick={() => pickProject(p.id)}
                ondblclick={() => startNaming("project", p.id, p.name)}
                ><DitherAvatar name={p.name} size={16} grid={6} cellPx={1} animate={false} /><span
                  class="row-label grow">{p.name}</span
                ></button
              ><RowMenu label="More for {p.name}" actions={projectActions(p)} />{/if}
          </div>

          <!-- The open project's chats, under it. -->
          {#if p.id === activeProjectId.value}<div class="chats">
              {#if !groups.length}<p class="empty row-label">
                  <Mascot size={14} /><span class="truncate">No chats yet.</span>
                </p>{/if}{#each groups as g (g.label)}<section class="day" aria-label={g.label}>
                  <h3 class="day-label row-label">{g.label}</h3>
                  <ul class="list">
                    {#each g.chats as c (c.id)}<li class="has-menu row-wrap">
                        {#if isNaming("chat", c.id)}<form
                            class="naming is-chat"
                            onsubmit={(e) => {
                              e.preventDefault()
                              commitName()
                            }}
                          >
                            <input
                              bind:this={field}
                              value={draft}
                              oninput={(e) => (draft = e.currentTarget.value)}
                              type="text"
                              name="chat-title"
                              aria-label="Chat title"
                              class="name-field"
                              onblur={commitName}
                              onkeydown={backOut}
                            />
                          </form>{:else}<button
                            type="button"
                            class="nav-row chat-row"
                            aria-current={c.id === chats.active ? "true" : undefined}
                            disabled={locked && c.id !== chats.active}
                            title={locked && c.id !== chats.active ? "Stop the turn to switch chats" : c.title}
                            onclick={() => pickChat(c.id)}
                            ondblclick={() => startNaming("chat", c.id, c.title)}
                            >{#if c.pinned}<DitherIcon name="Pin" size={12} strokeWidth={1.5} />{/if}<span
                              class="row-label grow">{c.title}</span
                            ><span class="row-label ago">{agoOf(c.at, now)}</span></button
                          ><RowMenu label="More for {c.title}" actions={chatActions(c)} />{/if}
                      </li>{/each}
                  </ul>
                </section>{/each}
            </div>{/if}
        </li>{/each}
    </ul>
  </section>

  <!-- The tools a harness built for its jobs: kept, found first, and run
    only when you allow it; remove one and it is gone. -->
  {#if mounted && built.list.length}<section class="group tools" aria-labelledby="side-tools">
      <button
        id="side-tools"
        type="button"
        class="nav-row tools-head"
        aria-expanded={toolsOpen}
        onclick={() => (toolsOpen = !toolsOpen)}
        ><DitherIcon name={toolsOpen ? "ChevronDown" : "ChevronRight"} size={12} strokeWidth={1.5} /><span
          class="row-label grow">Tools your agent built</span
        ><span class="row-label ago">{built.list.length}</span></button
      >
      {#if toolsOpen}<ul class="list">
          {#each built.list as t (t.name)}<li class="has-menu row-wrap">
              <p class="nav-row tool-row" title={t.description}>
                <DitherIcon name="Sparkles" size={13} strokeWidth={1.5} /><span class="row-label grow"
                  >{t.name.replace(/_/g, " ")}</span
                ><span class="row-label ago">{agoOf(t.at, now)}</span>
              </p>
              <RowMenu
                label="More for {t.name.replace(/_/g, ' ')}"
                actions={[{ label: "Remove tool", run: () => removeBuilt(t.name), danger: true }]}
              />
            </li>{/each}
        </ul>{/if}
    </section>{/if}

  <div class="foot">
    <a href={routePath("/")} class="nav-row" title="dither-ui home"
      ><BrandMark size={14} /><span class="row-label">dither-ui</span></a
    >
    <a href={routePath("/docs")} class="nav-row"
      ><DitherIcon name="Book" size={14} strokeWidth={1.5} /><span class="row-label">Docs</span></a
    >
  </div>

  <DitherAlertDialog
    open={!!doomed}
    title="Delete project?"
    description={doomed ? deleteWarning(doomed.id) : ""}
    confirmLabel="Delete"
    danger
    onConfirm={confirmDelete}
    onCancel={() => (doomed = null)}
  />
</aside>
