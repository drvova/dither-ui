<!-- A headline's words for the rise (`RiseWords.css`): each its own box, so
  each can travel, with the spaces between them left as text, so the line
  still breaks and reads as one; each carries its place (`--rise-word`),
  which the stylesheet staggers it by. `word` is a class every word wears
  (the hero's chrome ramp sits on each word, one horizon per line). -->
<script lang="ts">
  import "./RiseWords.css"

  let { text, word }: { text: string; word?: string } = $props()
  const words = $derived(text.split(" "))
</script>

{#each words as w, i (i)}<span
    data-rise="word"
    class={`rise-words-scope rise-word${word ? ` ${word}` : ""}`}
    style:--rise-word={i}>{w}</span
  >{#if i < words.length - 1}{" "}{/if}{/each}
