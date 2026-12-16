<!-- Click-to-copy around any trigger content. The scoped slot gets
  `{ copied, copy }` so the trigger can render its own feedback, and a
  polite aria-live region announces the result for screen readers. The slot
  should be a real control (button/link): this wrapper adds the clipboard
  behavior and the announcement, not the semantics. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { copyText } from "@dither-ui/kit/engine/copy-text.ts"
  import type { ClipboardProps, ClipboardScope } from "./props"

  let { value, disabled = false, onCopied, children }: ClipboardProps = $props()
  let copied = $state(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  async function copy() {
    if (disabled) return
    if (!(await copyText(value))) {
      copied = false
      return
    }
    copied = true
    onCopied?.(value)
    clearTimeout(timer)
    timer = setTimeout(() => {
      copied = false
    }, 1500)
  }

  onMount(() => () => clearTimeout(timer))

  // Read through a getter, so what the trigger renders from it follows it.
  const scope: ClipboardScope = {
    get copied() {
      return copied
    },
    copy,
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions --><div class="contents" onclick={copy}>{@render children?.(scope)}<span class="sr-only" role="status" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span></div>
