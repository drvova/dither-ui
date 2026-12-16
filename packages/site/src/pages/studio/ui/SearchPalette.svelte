<!-- Search, ⌘K: one field over everything the Studio holds: the chats of
  every project (the open one first), the projects, the open project's
  frames and the actions to start something. Arrows move, Enter opens,
  Escape or a press outside closes, and focus goes back where it was. -->
<script lang="ts">
  import { DitherIcon, type IconName } from "@dither-ui/kit"
  import { untrack } from "svelte"
  import { editor, selectArtboard } from "@/entities/editor/model/store.svelte"
  import { frame } from "@/entities/editor/model/view"
  import { chats, chatsOf, newChat, openChat, openProject } from "@/features/agent/chats.svelte"
  import { activeProjectId, createProject, projects, switchProject } from "@/features/persistence/persist.svelte"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import "./SearchPalette.css"

  type Hit = { id: string; icon: IconName; label: string; detail: string; run: () => void; disabled?: boolean }

  let {
    open,
    locked,
    onClose,
    onAgent,
    onLibrary,
  }: { open: boolean; locked: boolean; onClose?: () => void; onAgent?: () => void; onLibrary?: () => void } = $props()

  let query = $state("")
  let index = $state(0)
  let field: HTMLInputElement | undefined = $state()
  let back: HTMLElement | null = null

  $effect(() => {
    if (open)
      untrack(() => {
        back = document.activeElement as HTMLElement | null
        query = ""
        index = 0
        queueMicrotask(() => field?.focus())
      })
    else queueMicrotask(() => back?.focus?.())
  })

  const fits = (text: string) => text.toLowerCase().includes(query.trim().toLowerCase())

  // Read only while the palette is open: the other projects' chats come
  // from storage, which a server render has none of.
  const hits = $derived.by<Hit[]>(() => {
    if (!open) return []
    const q = query.trim()
    const out: Hit[] = []
    const actions: Hit[] = [
      {
        id: "a:chat",
        icon: "Edit",
        label: "New chat",
        detail: "action",
        run: () => (newChat(), onAgent?.()),
        disabled: locked,
      },
      {
        id: "a:project",
        icon: "Folder",
        label: "New project",
        detail: "action",
        run: () => createProject(`Project ${projects.length + 1}`),
        disabled: locked,
      },
      { id: "a:frame", icon: "Plus", label: "Add a frame", detail: "action", run: () => onLibrary?.() },
    ]
    // The open project's chats first, then every other project's.
    const ordered = [...projects].sort((a, b) =>
      a.id === activeProjectId.value ? -1 : b.id === activeProjectId.value ? 1 : 0,
    )
    for (const p of ordered)
      for (const c of chatsOf(p.id)) {
        if (q && !fits(c.title)) continue
        const here = p.id === activeProjectId.value
        out.push({
          id: `c:${p.id}:${c.id}`,
          icon: "Bot",
          label: c.title,
          detail: here ? "chat" : `chat in ${p.name}`,
          disabled: locked && !(here && c.id === chats.active),
          run: () => {
            if (!here) {
              switchProject(p.id)
              openProject(p.id)
            }
            openChat(c.id)
            onAgent?.()
          },
        })
      }
    for (const p of projects)
      if (!q || fits(p.name))
        out.push({
          id: `p:${p.id}`,
          icon: "Folder",
          label: p.name,
          detail: p.id === activeProjectId.value ? "project, open" : "project",
          disabled: locked && p.id !== activeProjectId.value,
          run: () => switchProject(p.id),
        })
    if (q)
      for (const a of editor.artboards)
        if (fits(a.name))
          out.push({
            id: `f:${a.id}`,
            icon: "Layout",
            label: a.name,
            detail: "frame",
            run: () => {
              selectArtboard(a.id)
              frame([a])
            },
          })
    const doable = actions.filter((a) => !q || fits(a.label))
    // With nothing typed: the actions, then the newest chats.
    return q ? [...out, ...doable] : [...doable, ...out.slice(0, 12)]
  })

  // The pick stays on the list as it shrinks.
  $effect.pre(() => {
    const n = hits.length
    untrack(() => (index = Math.min(index, Math.max(0, n - 1))))
  })

  function choose(h: Hit | undefined) {
    if (!h || h.disabled) return
    onClose?.()
    h.run()
  }
  function onKey(e: KeyboardEvent) {
    const n = hits.length
    if (e.key === "ArrowDown" && n) {
      e.preventDefault()
      index = (index + 1) % n
    } else if (e.key === "ArrowUp" && n) {
      e.preventDefault()
      index = (index - 1 + n) % n
    } else if (e.key === "Enter") {
      e.preventDefault()
      choose(hits[index])
    } else if (e.key === "Escape") {
      e.preventDefault()
      onClose?.()
    }
  }
  $effect(() => {
    const i = index
    queueMicrotask(() => document.getElementById(`search-hit-${i}`)?.scrollIntoView({ block: "nearest" }))
  })
</script>

{#if open}<!-- svelte-ignore a11y_no_static_element_interactions --><div
    class="search-palette-scope scrim"
    onpointerdown={(e) => e.target === e.currentTarget && onClose?.()}
  >
    <div class="palette" role="dialog" aria-modal="true" aria-label="Search">
      <label class="head"
        ><DitherIcon name="Search" size={15} strokeWidth={1.5} /><span class="sr-only"
          >Search chats, projects, frames and actions</span
        ><input
          bind:this={field}
          value={query}
          oninput={(e) => (query = e.currentTarget.value)}
          type="text"
          name="studio-search"
          role="combobox"
          aria-expanded="true"
          aria-controls="search-hits"
          aria-autocomplete="list"
          aria-activedescendant={hits.length ? `search-hit-${index}` : undefined}
          placeholder="Search chats, projects, frames"
          autocomplete="off"
          spellcheck={false}
          class="field"
          onkeydown={onKey}
        /></label
      >
      <ul id="search-hits" role="listbox" aria-label="Results" class="hits">
        {#each hits as h, i (h.id)}<!-- svelte-ignore a11y_click_events_have_key_events --><li
            id="search-hit-{i}"
            role="option"
            aria-selected={i === index}
            aria-disabled={h.disabled || undefined}
            class="hit"
            onpointerenter={() => (index = i)}
            onclick={() => choose(h)}
          >
            <DitherIcon name={h.icon} size={14} strokeWidth={1.5} /><span class="label">{h.label}</span><span
              class="detail">{h.detail}</span
            >
          </li>{/each}{#if !hits.length}<li class="none">
            <Mascot size={22} pose="blink" /><span>Nothing matches “{query.trim()}”.</span>
          </li>{/if}
      </ul>
    </div>
  </div>{/if}
