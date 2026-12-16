<script lang="ts">
  // What the message carries besides its words, as chips beside its frames:
  // a picture with its thumbnail and size, a pasted or dropped text with its
  // lines (pressed, it goes back into the field as typed text).
  import { DitherIcon } from "@dither-ui/kit"
  import { type Attachment, chipOf } from "@/widgets/agent/model/compose"
  import "./Attached.css"

  let {
    attachments,
    onRemove,
    onUnfold,
  }: { attachments: Attachment[]; onRemove?: (id: string) => void; onUnfold?: (id: string) => void } = $props()
</script>

{#each attachments as a (a.id)}
  {@const chip = chipOf(a)}
  <span class="attached-scope ctx first-line" data-kind={a.kind}>
    {#if a.kind === "image"}
      <img class="thumb" src={`data:${a.mimeType};base64,${a.data}`} alt="" width="14" height="14" />
    {:else}
      <DitherIcon name={a.kind === "quote" ? "Bookmark" : "File"} size={11} strokeWidth={1.5} />
    {/if}
    {#if a.kind === "text"}
      <button
        type="button"
        class="unfold row-label is-wrap"
        title={`Put ${a.name} back in the field as text`}
        onclick={() => onUnfold?.(a.id)}
      >
        {chip.name} <span class="dim">{chip.detail}</span>
      </button>
    {:else}
      <span class="row-label is-wrap">{chip.name} <span class="dim">{chip.detail}</span></span>
    {/if}
    <button type="button" class="ctx-x" aria-label={`Remove ${a.name}`} onclick={() => onRemove?.(a.id)}>
      <DitherIcon name="Close" size={10} strokeWidth={1.5} />
    </button>
  </span>
{/each}
