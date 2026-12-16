<script lang="ts">
  // The stack over the input, rows on the composer's own surface (one piece
  // with the card under it): what to ask next, the turn's plan as to-dos,
  // the queue (each message to edit, send now, move up or remove; paused
  // after a stop until you send the next), the run (what the harness does,
  // for how long, a quiet Stop) and, last and resting on the card, what the
  // turn changed on the canvas (`ChangesBar.svelte`).
  import { DitherIcon } from "@dither-ui/kit"
  import { watching } from "@/entities/editor/model/watch.svelte"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import type { TurnTraysProps } from "../props"
  import ChangesBar from "./ChangesBar.svelte"
  import "./TurnTrays.css"

  let props: TurnTraysProps = $props()

  let changesOpen = $state(false)
  const done = $derived(props.todos?.filter((t) => t.status === "completed").length ?? 0)
  /** The to-dos stay open while there is work left and fold once all are
   * done, unless the reader opened or closed them. */
  let todosChosen = $state<boolean | null>(null)
  const todosOpen = $derived(todosChosen ?? done < (props.todos?.length ?? 0))
  // A new turn's plan starts from the default again.
  watching(
    () => !!props.todos?.length,
    (has) => has || (todosChosen = null),
  )
</script>

{#if props.next.length}
  <div class="turn-trays-scope part">
    {#each props.next as s (s)}
      <button type="button" class="row is-key first-line" title={`Send: ${s}`} onclick={() => props.onAsk?.(s)}>
        <DitherIcon name="Sparkles" size={12} strokeWidth={1.5} />
        <span class="row-text row-label is-wrap">{s}</span>
        <DitherIcon class="go" name="ArrowUp" size={11} strokeWidth={1.5} />
      </button>
    {/each}
  </div>
{/if}
{#if props.todos?.length}
  {@const todos = props.todos}
  <div class="turn-trays-scope part">
    <button type="button" class="head" aria-expanded={todosOpen} onclick={() => (todosChosen = !todosOpen)}>
      <DitherIcon name={todosOpen ? "ChevronDown" : "ChevronRight"} size={12} strokeWidth={1.5} />
      <span class="row-label">{todos.length} {todos.length === 1 ? "to-do" : "to-dos"}</span>
      <span class="row-label dim">{done} of {todos.length} done</span>
    </button>
    {#if todosOpen}
      <ul class="rows">
        {#each todos as t}
          <li class="row first-line" data-status={t.status}>
            {#if t.status === "completed"}
              <DitherIcon name="CheckCircle" size={12} strokeWidth={1.5} />
            {:else}
              <span class="circle" aria-hidden="true"></span>
            {/if}
            <span class="row-text row-label is-wrap">{t.content}</span>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}
{#if props.queue.length}
  <div class="turn-trays-scope part">
    <div class="head is-split">
      <p class="grow is-static">
        <span class="row-label">{props.queue.length} in queue</span>
      </p>
      {#if props.paused && !props.run}
        <button type="button" class="key is-primary" onclick={() => props.onResume?.()}>
          <span class="row-label">Send next</span>
        </button>
      {/if}
      <button type="button" class="key" onclick={() => props.onClearQueue?.()}>
        <span class="row-label">Clear</span>
      </button>
    </div>
    {#if props.paused}
      <p class="row first-line dim">
        <DitherIcon name="Pause" size={12} strokeWidth={1.5} />
        <span class="row-text row-label is-wrap"
          >Paused after the stop. Send next, or Enter in an empty field, goes on.</span
        >
      </p>
    {/if}
    <ul class="rows">
      {#each props.queue as q, j (q.id)}
        <li class="row first-line">
          <span class="circle" aria-hidden="true"></span>
          <span class="row-text row-label is-wrap" title={q.text}
            >{q.text || "(no words)"}{#if q.attachments.length}
              <span class="dim"
                >with {q.attachments.length} {q.attachments.length === 1 ? "attachment" : "attachments"}</span
              >{/if}</span
          >
          {#if j > 0}
            <button
              type="button"
              class="row-key"
              aria-label={`Move up: ${q.text}`}
              title="Move up"
              onclick={() => props.onMoveUp?.(q.id)}
            >
              <DitherIcon name="ArrowUp" size={11} strokeWidth={1.5} />
            </button>
          {/if}
          <button
            type="button"
            class="row-key"
            aria-label={`Edit: ${q.text}`}
            title="Edit (alt ↑ takes the last back)"
            onclick={() => props.onEditQueued?.(q.id)}
          >
            <DitherIcon name="Edit" size={11} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            class="row-key is-word"
            title={props.run ? "Stop the turn and send this next" : "Send this now"}
            onclick={() => props.onSendNow?.(q.id)}
          >
            <span class="row-label">Send now</span>
          </button>
          <button
            type="button"
            class="row-key"
            aria-label={`Remove: ${q.text}`}
            title="Remove"
            onclick={() => props.onUnqueue?.(q.id)}
          >
            <DitherIcon name="Close" size={11} strokeWidth={1.5} />
          </button>
        </li>
      {/each}
    </ul>
  </div>
{/if}
{#if props.run}
  {@const run = props.run}
  <div class="turn-trays-scope part run">
    <!-- the mascot flies while the harness works, in the spinner's 12px slot -->
    <Mascot size={14} pose="fly" class="run-mascot" />
    <span class="row-label run-time">{run.doing} for {run.time}</span>
    {#if run.stuck}
      <button
        type="button"
        class="quiet text-destructive"
        title="The harness is not answering the stop: end its process"
        onclick={() => props.onForceStop?.()}
      >
        <span class="row-label">Force stop</span>
      </button>
    {:else}
      <button
        type="button"
        class="quiet"
        title="Stop (esc)"
        disabled={run.stopping}
        onclick={() => props.onStop?.()}
      >
        <span class="row-label">{run.stopping ? "Stopping…" : "Stop"}</span
        >{#if !run.stopping}<kbd class="row-label">esc</kbd>{/if}
      </button>
    {/if}
  </div>
{:else if props.changes}
  <ChangesBar {...props} changes={props.changes} open={changesOpen} onOpen={(v) => (changesOpen = v)} />
{/if}
