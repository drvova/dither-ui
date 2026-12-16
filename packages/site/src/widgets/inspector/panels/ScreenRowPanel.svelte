<!-- A screen's row: how its cells align and space, a cell to add, and its place. -->
<script lang="ts">
  import { editor, selectLayer } from "@/entities/editor/model/store.svelte"
  import {
    addCell,
    COMPONENT_REGISTRY,
    componentEntry,
    moveScreenRow,
    removeScreenRow,
    type ScreenModel,
    type ScreenRow,
  } from "@/entities/widget"
  import NumberField from "@/shared/ui/NumberField.svelte"
  import Segmented from "@/shared/ui/Segmented.svelte"
  import { DELETE_KEY, FIELD, KEY, ROW } from "../ui/fields"

  const ROW_ALIGNS = ["start", "center", "end", "stretch"] as const
  const ROW_JUSTIFY = ["start", "center", "end", "between"] as const

  let props: { screen: ScreenModel; row: ScreenRow } = $props()

  function addCellFromPicker(row: ScreenRow, e: Event) {
    const is = (e.target as HTMLSelectElement).value
    const entry = componentEntry(is)
    if (entry) {
      const cell = addCell(row, entry)
      selectLayer(`${editor.selectedArtboardId}:cell:${cell.id}`)
    }
    ;(e.target as HTMLSelectElement).value = ""
  }
</script>

<section class="flex flex-col gap-3">
  <p class="micro text-muted-foreground">Row</p>
  <Segmented
    modelValue={props.row.align}
    options={ROW_ALIGNS}
    label="align"
    onUpdateModelValue={(v) => (props.row.align = v)}
  />
  <Segmented
    modelValue={props.row.justify}
    options={ROW_JUSTIFY}
    label="justify"
    onUpdateModelValue={(v) => (props.row.justify = v)}
  />
  <NumberField
    modelValue={props.row.gap}
    label="gap"
    min={0}
    max={64}
    onUpdateModelValue={(v) => (props.row.gap = v)}
  />
  <label class={ROW}
    ><span class="prop-name">add</span><select
      name="add-cell"
      class={FIELD}
      onchange={(e) => addCellFromPicker(props.row, e)}
      ><option value="">component…</option>{#each COMPONENT_REGISTRY as c (c.is)}<option value={c.is}
          >{c.label}</option
        >{/each}</select
    ></label
  >
  <div class="flex gap-1.5 pt-1">
    <button type="button" class={KEY} onclick={() => moveScreenRow(props.screen, props.row.id, -1)}>↑ move</button>
    <button type="button" class={KEY} onclick={() => moveScreenRow(props.screen, props.row.id, 1)}>move ↓</button>
    <button type="button" class={DELETE_KEY} onclick={() => removeScreenRow(props.screen, props.row.id)}
      >delete</button
    >
  </div>
</section>
