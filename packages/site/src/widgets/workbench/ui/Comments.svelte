<!--
  Comment threads pinned to live elements: a numbered pin rides its element
  through re-renders (found again by its child path), opens its thread:
  messages, a reply field, resolve / reopen, delete. A new thread starts
  where the Comment tool clicks. Enter posts, Shift+Enter breaks the line,
  Escape closes. The pins are drawn in the overlay's SVG layer (`Pins`);
  each is pressed through the key of the same size laid over it here
  (named, focusable).
-->
<script lang="ts" module>
  const ago = (t: number) => {
    const s = Math.round((Date.now() - t) / 1000)
    return s < 60
      ? "now"
      : s < 3600
        ? `${Math.round(s / 60)}m`
        : s < 86400
          ? `${Math.round(s / 3600)}h`
          : `${Math.round(s / 86400)}d`
  }
</script>

<script lang="ts">
  import { holdPress } from "./hold"
  import { untrack } from "svelte"
  import { ICONS } from "@/widgets/workbench/model/tools"
  import { useBench } from "../context"
  import Icon from "./Icon.svelte"
  import "./Comments.css"

  const b = useBench()
  let text = $state("")
  let field: HTMLTextAreaElement | undefined = $state()
  const thread = $derived(b.ws().threads.find((t) => t.id === b.openThread()) ?? null)

  /** Where the popover opens: beside the pin, kept on the stage. */
  const place = $derived.by(() => {
    const p = thread ? b.pins()[thread.id] : b.draftThread()?.at
    if (!p) return null
    const w = 264
    const left = Math.min(Math.max(8, p.x + 14), Math.max(8, b.size().w - w - 8))
    return { left: `${left}px`, top: `${p.y + 14}px`, width: `${w}px` }
  })

  let first = true
  $effect(() => {
    void b.openThread()
    void b.draftThread()
    if (first) {
      first = false
      return
    }
    untrack(() => {
      text = ""
      queueMicrotask(() => field?.focus())
    })
  })

  function send() {
    if (!text.trim()) return
    if (b.draftThread()) b.submitThread(text)
    else if (thread) b.reply(thread.id, text)
    text = ""
  }

  function toggle(id: string) {
    b.setDraftThread(null)
    b.setOpenThread(b.openThread() === id ? null : id)
  }

  function close() {
    b.setOpenThread(null)
    b.setDraftThread(null)
  }

  function key(e: KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      send()
    } else if (e.key === "Escape") {
      e.preventDefault()
      e.stopPropagation()
      close()
    }
  }
</script>

<div class="wb-comments comments-scope"
  >{#each b.ws().threads as t (t.id)}{@const at = b.pins()[t.id]}<button
      type="button"
      class={`pin${t.resolved ? " resolved" : ""}${b.openThread() === t.id ? " open" : ""}`}
      style:left="{at?.x}px"
      style:top="{at?.y}px"
      style:display={at ? undefined : "none"}
      aria-label={`Comment ${t.n}${t.resolved ? ", resolved" : ""}: ${t.messages[0]?.text}`}
      aria-expanded={b.openThread() === t.id}
      {@attach holdPress}
      onclick={() => toggle(t.id)}>{t.n}</button
    >{/each}{#if (thread || b.draftThread()) && place}<!-- svelte-ignore a11y_interactive_supports_focus --><div
      class="pop"
      role="dialog"
      aria-label={thread ? `Comment ${thread.n} on ${thread.anchor.label}` : "New comment"}
      style:left={place.left}
      style:top={place.top}
      style:width={place.width}
      {@attach holdPress}
      ><header class="head"
        ><span class="micro">{thread ? `#${thread.n}` : "New"} on {thread?.anchor.label ?? b.draftThread()?.label}</span
        ><button type="button" class="icon" aria-label="Close" onclick={close}><Icon d={ICONS.close} size={14} /></button
        ></header
      >{#if thread}{@const th = thread}<ol class="msgs"
          >{#each th.messages as m (m.id)}<li class="msg"
              ><p>{m.text}</p><span class="meta"
                >{ago(m.at)}{" "}<button
                  type="button"
                  class="link"
                  aria-label={`Delete: ${m.text.slice(0, 40)}`}
                  onclick={() => b.removeMessage(th.id, m.id)}>delete</button
                ></span
              ></li
            >{/each}</ol
        >{/if}<textarea
        bind:this={field}
        value={text}
        class="field"
        rows="2"
        aria-label={thread ? "Reply" : `Comment on ${b.draftThread()?.label}`}
        placeholder={thread ? "Reply…" : "What should change here?"}
        oninput={(e) => (text = e.currentTarget.value)}
        onkeydown={key}
      ></textarea><footer class="foot"
        >{#if thread}{@const th = thread}<button
            type="button"
            class="act"
            onclick={() => b.setResolved(th.id, !th.resolved)}>{th.resolved ? "Reopen" : "Resolve"}</button
          ><button type="button" class="act" onclick={() => b.moveThread(th.id)}>Move</button><button
            type="button"
            class="act"
            onclick={() => b.removeThread(th.id)}>Delete</button
          >{/if}<button type="button" class="act primary" disabled={!text.trim()} onclick={send}
          >{thread ? "Reply" : "Comment"}</button
        ></footer
      ></div
    >{/if}</div
>
