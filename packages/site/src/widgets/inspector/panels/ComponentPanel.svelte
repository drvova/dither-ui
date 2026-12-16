<!-- A registry component's frame: its rows read off the component's entry. -->
<script lang="ts">
  import { componentEntry } from "@/entities/widget"
  import ComponentPropsPanel from "../ui/ComponentPropsPanel.svelte"
  import type { WidgetPanelProps } from "./types"

  let props: WidgetPanelProps<"component"> = $props()
  const spec = $derived(componentEntry(props.widget.is))
</script>

{#if spec}<section class="flex flex-col gap-3">
    <p class="micro text-muted-foreground">{spec.label}</p>
    <ComponentPropsPanel entry={spec} target={props.widget} />
  </section>{/if}
