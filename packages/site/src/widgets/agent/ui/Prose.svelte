<script lang="ts">
  // A reply set as prose: its blocks as elements, never as HTML.
  import { DitherIcon } from "@dither-ui/kit"
  import { copyText } from "@dither-ui/kit/engine"
  import { type Inline, parseProse } from "@/widgets/agent/model/prose"
  import "./Prose.css"

  let { text, live = false }: { text: string; live?: boolean } = $props()

  const blocks = $derived(parseProse(text))
  const last = $derived(blocks.length - 1)
  /** The code block just copied, by its place, for a moment. */
  let copied = $state<number | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined
  async function copy(at: number, code: string) {
    if (!(await copyText(code))) return
    copied = at
    clearTimeout(timer)
    timer = setTimeout(() => (copied = null), 1600)
  }
  $effect(() => () => clearTimeout(timer))
</script>

<!-- One line's spans: code, bold, or its words. -->
{#snippet spans(line: Inline[])}{#each line as s}{#if s.kind === "code"}<code>{s.text}</code
      >{:else if s.kind === "strong"}<strong>{s.text}</strong>{:else}{s.text}{/if}{/each}{/snippet}

<div class="prose-scope prose">
  {#each blocks as b, i}
    {#if b.kind === "heading"}
      <svelte:element this={`h${b.level + 2}`} class="h">{@render spans(b.inline)}</svelte:element>
    {:else if b.kind === "list"}
      <svelte:element this={b.ordered ? "ol" : "ul"}>
        {#each b.items as item}<li>{@render spans(item)}</li>{/each}
      </svelte:element>
    {:else if b.kind === "code"}
      <div class="code">
        <pre data-lang={b.lang || undefined}><code>{b.text}</code></pre>
        {#if !live || i !== last}
          <button
            type="button"
            class="row-key code-copy"
            aria-label={copied === i ? "Copied" : "Copy code"}
            title={copied === i ? "Copied" : "Copy code"}
            onclick={() => copy(i, b.text)}
          >
            <DitherIcon name={copied === i ? "Check" : "Copy"} size={12} strokeWidth={1.5} />
          </button>
        {/if}
      </div>
    {:else}
      <p>
        {@render spans(b.inline)}{#if live && i === last}<span class="caret" aria-hidden="true"></span>{/if}
      </p>
    {/if}
  {/each}
  {#if live && !blocks.length}
    <p><span class="caret" aria-hidden="true"></span></p>
  {/if}
</div>
