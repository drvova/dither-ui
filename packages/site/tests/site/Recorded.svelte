<!-- A kit component that only records what it is handed (the codegen
     spec's stand-in kit): its props, and the text its children render. -->
<script lang="ts">
  import { onMount, type Snippet } from "svelte"

  type Seen = { is: string; props: Record<string, unknown> }
  let {
    is,
    props,
    seen,
  }: { is: string; props: Record<string, unknown> & { children?: Snippet<[unknown]> }; seen: Seen[] } = $props()
  // svelte-ignore state_referenced_locally
  const entry: Seen = { is, props: Object.fromEntries(Object.keys(props).filter((k) => k !== "children" && k !== "$$slots").map((k) => [k, props[k]])) }
  // svelte-ignore state_referenced_locally
  seen.push(entry)
  let text: HTMLSpanElement
  onMount(() => {
    if (props.children && text.textContent) entry.props.children = text.textContent
  })
</script>

<span bind:this={text}>{@render props.children?.({})}</span>
