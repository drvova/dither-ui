<!--
  The field a note is written in, in place: Enter keeps the note,
  Shift+Enter breaks the line, Escape or leaving the field keeps it too; an
  empty note goes. Double-click a note (Select or any annotate tool) to
  write in it again. The field carries `data-note` like the drawn note
  (`NoteShapes`).
-->
<script lang="ts">
  import { untrack } from "svelte"
  import { useBench } from "../context"
  import "./Notes.css"

  const b = useBench()
  let field: HTMLTextAreaElement | undefined = $state()
  let text = $state("")
  const note = $derived(b.ws().notes.find((n) => n.id === b.editing()) ?? null)

  $effect(() => {
    const id = b.editing()
    untrack(() => {
      text = b.ws().notes.find((n) => n.id === id)?.text ?? ""
      queueMicrotask(() => field?.focus())
    })
  })

  function done(id: string) {
    if (b.editing() === id) b.commitNote(id, text)
  }

  function key(e: KeyboardEvent, id: string) {
    if (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey)) {
      e.preventDefault()
      e.stopPropagation()
      done(id)
    }
  }
</script>

<div class="wb-notes notes-scope"
  >{#if note}{@const n = note}<div
      class="note"
      data-note={n.id}
      style:left="{n.at.x}px"
      style:top="{n.at.y}px"
      style:color={n.color}
      style:font-size="{n.size}px"
      ><textarea
        bind:this={field}
        value={text}
        class="field"
        rows={Math.max(1, text.split("\n").length)}
        cols={Math.max(8, ...text.split("\n").map((l) => l.length + 1))}
        aria-label="Note text"
        placeholder="Write a note"
        oninput={(e) => (text = e.currentTarget.value)}
        onkeydown={(e) => key(e, n.id)}
        onblur={() => done(n.id)}
      ></textarea></div
    >{/if}</div
>
