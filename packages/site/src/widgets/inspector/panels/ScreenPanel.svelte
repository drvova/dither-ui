<!-- A screen frame: its rows' gap and padding, or the row or cell picked in it. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { editor } from "@/entities/editor/model/store.svelte"
  import { addScreenRow, findCell, findRow } from "@/entities/widget"
  import NumberField from "@/shared/ui/NumberField.svelte"
  import { KEY } from "../ui/fields"
  import ScreenCellPanel from "./ScreenCellPanel.svelte"
  import ScreenRowPanel from "./ScreenRowPanel.svelte"
  import type { WidgetPanelProps } from "./types"

  let props: WidgetPanelProps<"screen"> = $props()
  // The row or cell picked in the screen, read off the selected layer's id.
  const row = $derived.by(() => {
    const match = editor.selectedLayerId.match(/:row:(.+)$/)
    return match ? findRow(props.widget, match[1]) : undefined
  })
  const cell = $derived.by(() => {
    const match = editor.selectedLayerId.match(/:cell:(.+)$/)
    return match ? findCell(props.widget, match[1]) : undefined
  })
</script>

{#if cell}<ScreenCellPanel screen={props.widget} hit={cell} />{:else if row}<ScreenRowPanel
    screen={props.widget}
    {row}
  />{:else}<section class="flex flex-col gap-3">
    <p class="micro text-muted-foreground">Screen</p>
    <NumberField
      modelValue={props.widget.gap}
      label="row gap"
      min={0}
      max={64}
      onUpdateModelValue={(v) => (props.widget.gap = v)}
    />
    <NumberField
      modelValue={props.widget.padding}
      label="padding"
      min={0}
      max={64}
      onUpdateModelValue={(v) => (props.widget.padding = v)}
    />
    <button type="button" class={cn("self-start", KEY)} onclick={() => addScreenRow(props.widget)}>+ row</button>
  </section>{/if}
