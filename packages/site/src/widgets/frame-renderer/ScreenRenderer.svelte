<!-- A screen: rows of registry components, each row and cell a layer a press
  selects. -->
<script lang="ts">
  import { boundProps, fieldLabel, type ScreenCell, type ScreenModel, screenLayerId } from "@/entities/widget"
  import { layerMark } from "@/entities/artboard"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { editor, selectLayer } from "@/entities/editor/model/store.svelte"
  import FieldWrap from "./FieldWrap.svelte"
  import { kitComponent, modelProps } from "./kit-part"

  const JUSTIFY: Record<string, string> = {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
    between: "justify-between",
  }
  const ALIGN: Record<string, string> = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
    stretch: "items-stretch",
  }

  let { screen, artboardId }: { screen: ScreenModel; artboardId: string } = $props()
  const cellId = (cell: ScreenCell) => screenLayerId(artboardId, "cell", cell.id)
  const rowId = (row: { id: string }) => screenLayerId(artboardId, "row", row.id)

  /** A press on a row or a cell selects it and goes no further. One from
   * an overlay a component opened elsewhere in the page is not on it. */
  function press(e: PointerEvent & { currentTarget: HTMLElement }, id: string) {
    if (!e.currentTarget.contains(e.target as Node)) return
    e.stopPropagation()
    selectLayer(id)
  }
</script>

<div class="flex h-full w-full flex-col overflow-hidden" style:gap="{screen.gap}px" style:padding="{screen.padding}px">
  {#each screen.rows as row (row.id)}<div
      class={cn(
        "flex min-h-6 rounded-sm",
        ALIGN[row.align],
        JUSTIFY[row.justify],
        editor.selectedLayerId === rowId(row) ? "ring-1 ring-accent/60" : "",
      )}
      {...layerMark(rowId(row))}
      style:gap="{row.gap}px"
      onpointerdown={(e) => press(e, rowId(row))}
    >
      {#each row.cells as cell (cell.id)}{@const Part = kitComponent(cell.is)}<div
          class={cn(
            "rounded-sm",
            cell.grow ? "flex-1 min-w-0" : "",
            editor.selectedLayerId === cellId(cell) ? "ring-1 ring-accent" : "",
          )}
          {...layerMark(cellId(cell))}
          onpointerdown={(e) => press(e, cellId(cell))}
        >
          <FieldWrap label={fieldLabel(cell.is, cell.props)} class="w-full"
            >{#if cell.slotText != null}<Part
                {...boundProps(cell.is, cell.props)}
                {...modelProps(cell.is, cell)}
                class={cell.grow ? "w-full" : ""}>{cell.slotText}</Part
              >{:else}<Part
                {...boundProps(cell.is, cell.props)}
                {...modelProps(cell.is, cell)}
                class={cell.grow ? "w-full" : ""}
              />{/if}</FieldWrap
          >
        </div>{/each}{#if row.cells.length === 0}<span class="px-1 text-[10px] text-muted-foreground"
          >Empty row. Add a component in the inspector.</span
        >{/if}
    </div>{/each}
</div>
