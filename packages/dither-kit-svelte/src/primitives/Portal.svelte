<!-- Teleport by name: renders the slot elsewhere in the DOM (dialogs,
  popovers, toasts escaping `overflow: hidden`), in a block of its own
  appended to the target and removed with it. Defaults to `body`;
  `disabled` renders in place. -->
<script lang="ts">
  import type { Attachment } from "svelte/attachments"
  import type { PortalProps } from "./props"

  let { to = "body", disabled = false, children }: PortalProps = $props()

  const teleport: Attachment<HTMLElement> = (node) => {
    ;(document.querySelector(to) ?? document.body).appendChild(node)
    return () => node.remove()
  }
</script>

{#if !disabled}<div {@attach teleport}>{@render children?.()}</div>{:else}{@render children?.()}{/if}
