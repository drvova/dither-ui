<!-- A text field inside the DitherField that carries its visible label (the
  kit's own pairing: the label tied to the control by the field's context),
  anything else as it is. The code export writes the same (`fieldLabel`).
  DitherField takes no class, so the caller's stands on a box around it. -->
<script lang="ts">
  import type { Snippet } from "svelte"
  import { DitherField } from "@dither-ui/kit"

  let { label, class: className, children }: { label: string | null; class?: string; children: Snippet } = $props()
</script>

{#if label}<div class={className}><DitherField {label}>{@render children()}</DitherField></div>{:else}{@render children()}{/if}
