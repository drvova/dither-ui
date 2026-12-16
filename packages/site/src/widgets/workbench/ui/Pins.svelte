<!-- The comment threads' pins in the overlay's SVG layer, each riding its
  element; pressed through a key of the same size laid over it (`Comments`). -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { useBench } from "../context"
  import Pin from "./Pin.svelte"
  import "./Comments.css"

  const b = useBench()
  const draft = $derived(b.draftThread())
</script>

<g class="comments-scope"
  >{#each b.ws().threads as t (t.id)}{@const at = b.pins()[t.id]}{#if at}<Pin
        {at}
        label={String(t.n)}
        class={`pin${t.resolved ? " resolved" : ""}${b.openThread() === t.id ? " open" : ""}`}
      />{/if}{/each}{#if draft}<Pin at={draft.at} label="+" class="pin draft" />{/if}</g
>
