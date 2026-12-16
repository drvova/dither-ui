<!-- A screen's cell: its component's rows, whether it fills its row, and its place. -->
<script lang="ts">
  import { DitherIcon } from "@dither-ui/kit"
  import { componentEntry, moveCell, removeCell, type ScreenCell, type ScreenModel, type ScreenRow } from "@/entities/widget"
  import Toggle from "@/shared/ui/Toggle.svelte"
  import ComponentPropsPanel from "../ui/ComponentPropsPanel.svelte"
  import { DELETE_KEY } from "../ui/fields"

  const MOVE_KEY =
    "flex min-h-6 items-center gap-1.5 rounded border border-border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"

  let props: { screen: ScreenModel; hit: { row: ScreenRow; cell: ScreenCell } } = $props()
  const entry = $derived(componentEntry(props.hit.cell.is))
</script>

<section class="flex flex-col gap-3">
  <p class="micro text-muted-foreground">{entry?.label ?? props.hit.cell.is}</p>
  {#if entry}<ComponentPropsPanel {entry} target={props.hit.cell} />{/if}
  <Toggle modelValue={props.hit.cell.grow} label="grow (fill row)" onUpdateModelValue={(v) => (props.hit.cell.grow = v)} />
  <div class="flex gap-1.5 pt-1">
    <button type="button" class={MOVE_KEY} onclick={() => moveCell(props.hit.row, props.hit.cell.id, -1)}
      ><DitherIcon name="ArrowLeft" size={12} strokeWidth={1.5} />Move left</button
    >
    <button type="button" class={MOVE_KEY} onclick={() => moveCell(props.hit.row, props.hit.cell.id, 1)}
      ><DitherIcon name="ArrowRight" size={12} strokeWidth={1.5} />Move right</button
    >
    <button type="button" class={DELETE_KEY} onclick={() => removeCell(props.screen, props.hit.cell.id)}
      >delete</button
    >
  </div>
</section>
