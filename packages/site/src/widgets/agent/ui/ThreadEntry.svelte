<script lang="ts">
  // One entry of the composer's thread, as the panel hands it: your message
  // as a bubble (its restore key beside it), the reply as prose with a copy
  // key, the harness's reasoning and each step as folds, a permission
  // prompt answered in place, the turn's close. The panel owns every state;
  // this only draws it and says what was asked.
  import { DitherIcon } from "@dither-ui/kit"
  import { type Entry, secondsOf } from "../model/thread"
  import Prose from "./Prose.svelte"
  import "./ThreadEntry.css"

  let props: {
    entry: Entry
    /** The reply streaming now / the thought streaming now. */
    live?: boolean
    /** The reply was just copied. */
    copied?: boolean
    /** The message's checkpoint can be restored. */
    restorable?: boolean
    /** Your message can be edited and sent again from here (no turn running). */
    editable?: boolean
    /** The thread's newest entry while the harness is idle: a turn's close
     * then offers its next move (Continue after a stop, Try again after a
     * failure). */
    latest?: boolean
    /** The permission prompt that takes the number keys. */
    numbered?: boolean
    onRestore?: () => void
    onEdit?: () => void
    onQuote?: () => void
    onCopy?: () => void
    onAnswer?: (id: string) => void
    onToggle?: (open: boolean) => void
    onAgain?: () => void
    onContinue?: () => void
  } = $props()

  /** A long message folds to its first lines until opened. */
  const LONG = { lines: 8, chars: 600 }
  const entry = $derived(props.entry)
  const long = $derived(
    (entry.kind === "user" || entry.kind === "followup") &&
      (entry.text.split("\n").length > LONG.lines || entry.text.length > LONG.chars),
  )
  let unfolded = $state(false)
  const toggled = (e: Event) => props.onToggle?.((e.target as HTMLDetailsElement).open)
</script>

{#if entry.kind === "user" || entry.kind === "followup"}
  <div class="thread-entry-scope msg-row">
    <div class="msg-keys">
      {#if props.editable}
        <button
          type="button"
          class="restore"
          aria-label="Edit from here"
          title="Edit and send again from here"
          onclick={() => props.onEdit?.()}
        >
          <DitherIcon name="Edit" size={12} strokeWidth={1.5} />
        </button>
      {/if}
      {#if props.restorable}
        <button
          type="button"
          class="restore"
          aria-label="Restore checkpoint"
          title="Restore checkpoint: the canvas as it was before this message"
          onclick={() => props.onRestore?.()}
        >
          <DitherIcon name="Undo" size={12} strokeWidth={1.5} />
        </button>
      {/if}
      <button
        type="button"
        class="restore"
        aria-label={props.copied ? "Copied" : "Copy message"}
        title={props.copied ? "Copied" : "Copy message"}
        onclick={() => props.onCopy?.()}
      >
        <DitherIcon name={props.copied ? "Check" : "Copy"} size={12} strokeWidth={1.5} />
      </button>
    </div>
    <div class="msg">
      {#if entry.context?.length || entry.attached?.length}
        <div class="chips">
          {#each entry.context ?? [] as c (c.id)}
            <span class="ctx first-line" title={entry.pictured ? `${c.name}, sent with a picture` : c.name}>
              <DitherIcon name={entry.pictured ? "Image" : "Layout"} size={11} strokeWidth={1.5} />
              <span class="row-label is-wrap">{c.name}</span>
            </span>
          {/each}
          {#each entry.attached ?? [] as f}
            <span class="ctx first-line" title={`${f.name}, ${f.detail}`}>
              <DitherIcon
                name={f.kind === "image" ? "Image" : f.kind === "quote" ? "Bookmark" : "File"}
                size={11}
                strokeWidth={1.5}
              />
              <span class="row-label is-wrap">{f.name}</span>
            </span>
          {/each}
        </div>
      {/if}
      <p class="msg-text" data-folded={long && !unfolded ? "true" : undefined}>{entry.text}</p>
      {#if long}
        <button type="button" class="more" aria-expanded={unfolded} onclick={() => (unfolded = !unfolded)}>
          {unfolded ? "Show less" : "Show more"}
        </button>
      {/if}
    </div>
  </div>
{:else if entry.kind === "assistant"}
  <div class="thread-entry-scope reply">
    <Prose text={entry.text} live={props.live} />
    {#if !props.live}
      <div class="reply-actions">
        <button
          type="button"
          class="row-key"
          aria-label={props.copied ? "Copied" : "Copy reply"}
          title={props.copied ? "Copied" : "Copy reply"}
          onclick={() => props.onCopy?.()}
        >
          <DitherIcon name={props.copied ? "Check" : "Copy"} size={12} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          class="row-key"
          aria-label="Quote reply"
          title="Quote this reply in your message (or select a part of it)"
          onclick={() => props.onQuote?.()}
        >
          <DitherIcon name="Bookmark" size={12} strokeWidth={1.5} />
        </button>
      </div>
    {/if}
  </div>
{:else if entry.kind === "thought"}
  <details class="thread-entry-scope thought fold" open={entry.open} ontoggle={toggled}>
    <summary>
      {#if props.live}
        <span class="spin" aria-hidden="true"></span>
      {:else}
        <DitherIcon name="Sparkles" size={12} strokeWidth={1.5} />
      {/if}
      <span class="row-label">{props.live ? "Thinking" : entry.ms ? `Thought for ${secondsOf(entry.ms)}` : "Thought"}</span>
      <DitherIcon class="chev" name="ChevronRight" size={11} strokeWidth={1.5} />
    </summary>
    <p class="thought-text">{entry.text.trim()}</p>
  </details>
{:else if entry.kind === "tool"}
  <details class="thread-entry-scope step fold" open={entry.open} data-ok={String(entry.ok)} ontoggle={toggled}>
    <summary class="first-line" title={entry.summary}>
      <DitherIcon name={entry.icon ?? "Terminal"} size={12} strokeWidth={1.5} />
      <span class="row-label is-wrap">{entry.title || entry.name}</span>
      <DitherIcon class="chev" name="ChevronRight" size={11} strokeWidth={1.5} />
    </summary>
    <pre class="detail">{entry.detail}</pre>
  </details>
{:else if entry.kind === "activity"}
  <div class="thread-entry-scope step activity first-line" data-status={entry.status}>
    {#if entry.status === "pending" || entry.status === "in_progress"}
      <span class="spin" aria-hidden="true"></span>
    {:else}
      <DitherIcon name={entry.status === "failed" ? "XCircle" : "CheckCircle"} size={12} strokeWidth={1.5} />
    {/if}
    <span class="row-label is-wrap">{entry.title}</span>
  </div>
{:else if entry.kind === "approval"}
  <div class="thread-entry-scope approval" data-answered={String(entry.answered !== null)}>
    <p class="approval-title"><DitherIcon name="AlertTriangle" size={12} strokeWidth={1.5} />{entry.title}</p>
    {#if entry.code}
      <details class="fold approval-code" open={entry.answered === null}>
        <summary>
          <DitherIcon name="Code" size={12} strokeWidth={1.5} />
          <span class="row-label">Its code, {entry.code.split("\n").length} lines</span>
          <DitherIcon class="chev" name="ChevronRight" size={11} strokeWidth={1.5} />
        </summary>
        <pre class="detail">{entry.code}</pre>
      </details>
    {/if}
    {#if entry.answered === null}
      <div class="choices">
        {#each entry.options as o, n (o.id)}
          <button
            type="button"
            class={`key first-line${o.primary ? " is-primary" : ""}`}
            aria-keyshortcuts={props.numbered && n < 9 ? String(n + 1) : undefined}
            onclick={() => props.onAnswer?.(o.id)}
          >
            {#if props.numbered && n < 9}<span class="num" aria-hidden="true">{n + 1}</span>{/if}
            <span class="row-label is-wrap">{o.label}</span>
          </button>
        {/each}
      </div>
    {:else}
      <p class="note">Answered {entry.answered}</p>
    {/if}
  </div>
{:else if entry.kind === "worked"}
  <div class="thread-entry-scope worked" data-end={entry.end}>
    <p>
      <DitherIcon
        name={entry.end === "stopped" ? "Pause" : entry.end === "failed" ? "AlertCircle" : "Clock"}
        size={11}
        strokeWidth={1.5}
      />
      <span class="row-label"
        >{entry.end === "stopped" ? "Stopped after" : entry.end === "failed" ? "Failed after" : "Worked for"}
        {secondsOf(entry.ms)}</span
      >
    </p>
    {#if props.latest && entry.end === "stopped"}
      <button type="button" class="key" onclick={() => props.onContinue?.()}>
        <DitherIcon name="Play" size={11} strokeWidth={1.5} />
        <span class="row-label">Continue</span>
      </button>
    {:else if props.latest && entry.end === "failed"}
      <button type="button" class="key" onclick={() => props.onAgain?.()}>
        <DitherIcon name="Refresh" size={11} strokeWidth={1.5} />
        <span class="row-label">Try again</span>
      </button>
    {/if}
  </div>
{:else if entry.kind === "error"}
  <p class="thread-entry-scope line-error">{entry.text}</p>
{:else if entry.kind === "system"}
  <p class="thread-entry-scope line-system">{entry.text}</p>
{/if}
