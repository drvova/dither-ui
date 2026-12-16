<script lang="ts">
  // What the turn changed on the canvas, the last part of the trays over the
  // input (resting on the card, in the trays' own scope): Undo all, Keep,
  // each frame to show, undo or keep; a frame just undone can be put back.
  // What it shows is `model/changes.ts`'s.
  import { DitherIcon } from "@dither-ui/kit"
  import type { ChangesBarProps } from "../props"

  let props: ChangesBarProps = $props()
</script>

<div class="turn-trays-scope part">
  {#if props.changes.frames.length}
    <div class="head is-split">
      <button type="button" class="toggle" aria-expanded={props.open} onclick={() => props.onOpen(!props.open)}>
        <DitherIcon name={props.open ? "ChevronDown" : "ChevronRight"} size={12} strokeWidth={1.5} />
        <span class="row-label"
          >{props.changes.frames.length} {props.changes.frames.length === 1 ? "frame" : "frames"} changed</span
        >
      </button>
      <button type="button" class="key" onclick={() => props.onUndo?.()}>
        <span class="row-label">Undo all</span>
      </button>
      <button type="button" class="key is-primary" onclick={() => props.onKeep?.()}>
        <span class="row-label">Keep</span>
      </button>
    </div>
  {/if}
  {#if props.putBack}
    <p class="row first-line dim" role="status">
      <DitherIcon name="Undo" size={12} strokeWidth={1.5} />
      <span class="row-text row-label is-wrap">Undid {props.putBack}</span>
      <button type="button" class="row-key is-word" onclick={() => props.onPutBack?.()}>
        <span class="row-label">Put it back</span>
      </button>
    </p>
  {/if}
  {#if props.open && props.changes.frames.length}
    <ul class="rows">
      {#each props.changes.frames as f (f.id)}
        <li class="row first-line">
          <DitherIcon name="Layout" size={12} strokeWidth={1.5} />
          <span class="row-text row-label is-wrap">{f.name}</span>
          {#if props.shown(f.id)}
            <button
              type="button"
              class="row-key is-word"
              aria-label={`Show ${f.name}`}
              onclick={() => props.onShow?.(f.id)}
            >
              <span class="row-label">Show</span>
            </button>
          {/if}
          <button
            type="button"
            class="row-key is-word"
            aria-label={`Undo ${f.name}`}
            title={`Undo what the turn did to ${f.name}`}
            onclick={() => props.onUndoFrame?.(f.id)}
          >
            <span class="row-label">Undo</span>
          </button>
          <button
            type="button"
            class="row-key is-word"
            aria-label={`Keep ${f.name}`}
            onclick={() => props.onKeepFrame?.(f.id)}
          >
            <span class="row-label">Keep</span>
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
