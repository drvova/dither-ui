<!-- The selected chart's data as a table under the canvas: a row per point,
  a column per shown series (a pie's name and value), a CSV to replace it. -->
<script lang="ts">
  import { DitherIcon } from "@dither-ui/kit"
  import { cssColor } from "@dither-ui/kit/engine"
  import { addRow, addSeries, importCsv, LABEL_KEY, removeRow, renamePieSlice } from "@/entities/chart"
  import { editor, replay, selectedArtboard, selectedChart } from "@/entities/editor/model/store.svelte"
  import { familyOf } from "@/shared/config"

  /** A number field's text as its value: its number, or the text itself
   * when it reads as none. */
  const numberOf = (text: string): string | number => {
    const n = parseFloat(text)
    return Number.isNaN(n) ? text : n
  }

  /** A field that shows a cell: written when the cell changes, and left
   * alone while it already reads as the cell (a number being typed keeps its
   * text). */
  const shows =
    (read: () => unknown, number = false) =>
    (el: HTMLInputElement) => {
      const value = read() ?? ""
      if ((number ? numberOf(el.value) : el.value) !== value) el.value = String(value)
    }

  const isChartFrame = $derived(!!selectedArtboard.value && !selectedArtboard.value.widget)
  const shown = $derived(editor.dataOpen && isChartFrame ? selectedChart.value : null)
  const fam = $derived(selectedChart.value ? familyOf(selectedChart.value.type) : "cartesian")
  const labelKey = $derived(LABEL_KEY[fam])
  const columns = $derived(fam === "pie" ? [] : (selectedChart.value?.series.filter((s) => s.on) ?? []))

  function onPieName(index: number, e: Event) {
    if (!selectedChart.value) return
    renamePieSlice(selectedChart.value, index, (e.target as HTMLInputElement).value)
  }

  let csvInput: HTMLInputElement | undefined = $state()
  async function onCsvFile(e: Event) {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    if (file && selectedChart.value && importCsv(selectedChart.value, await file.text())) replay()
    input.value = ""
  }
</script>

{#if shown}{@const c = shown}<div
    class="absolute inset-x-0 bottom-0 z-20 max-h-64 border-t border-border bg-card/95 backdrop-blur"
  >
    <div class="flex h-9 items-center justify-between border-b border-border/60 px-3">
      <span class="text-[11.5px] font-medium text-muted-foreground">Data</span>
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          title="Replace the data from a CSV file (first column = labels)"
          class="rounded border border-border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          onclick={() => csvInput?.click()}>Import CSV</button
        >
        <input
          bind:this={csvInput}
          type="file"
          accept=".csv,text/csv"
          name="import-csv"
          class="hidden"
          onchange={onCsvFile}
        />
        {#if fam !== "pie"}<button
            type="button"
            class="rounded border border-border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            onclick={() => addSeries(c)}>+ series</button
          >{/if}
        <button
          type="button"
          class="rounded border border-border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          onclick={() => addRow(c)}>+ row</button
        >
        <button
          type="button"
          class="flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          aria-label="Close data editor"
          onclick={() => (editor.dataOpen = false)}
        >
          <DitherIcon name="Close" size={13} strokeWidth={1.5} />
        </button>
      </div>
    </div>

    <div class="max-h-[220px] overflow-auto p-2">
      <table class="w-full border-collapse text-xs">
        <thead>
          <tr class="text-left text-[11px] text-muted-foreground"
            ><th class="px-2 py-1 font-medium">{labelKey}</th>{#if fam === "pie"}<th class="px-2 py-1 font-medium"
                >value</th
              >{/if}{#each columns as s (s.key)}<th class="px-2 py-1 font-medium"
                ><span class="inline-flex items-center gap-1.5"
                  ><span class="size-2 rounded-[2px]" style:background-color={cssColor(s.color)}></span>{s.label}</span
                ></th
              >{/each}<th class="w-8"></th></tr
          >
        </thead>
        <tbody>
          {#each c.rows as row, i}<tr class="border-t border-border/40"
              ><td class="px-1 py-0.5"
                >{#if fam === "pie"}<input
                    value={row.name}
                    type="text"
                    name="row-{i}-name"
                    autocomplete="off"
                    class="w-full min-w-24 rounded border border-transparent bg-transparent px-1 py-0.5 text-foreground outline-none hover:border-border focus:border-ring"
                    onchange={(e) => onPieName(i, e)}
                  />{:else}<input
                    {@attach shows(() => row[labelKey])}
                    type="text"
                    name="row-{i}-label"
                    autocomplete="off"
                    class="w-full min-w-24 rounded border border-transparent bg-transparent px-1 py-0.5 text-foreground outline-none hover:border-border focus:border-ring"
                    oninput={(e) => (row[labelKey] = e.currentTarget.value)}
                  />{/if}</td
              >{#if fam === "pie"}<td class="px-1 py-0.5"
                  ><input
                    {@attach shows(() => row.value, true)}
                    type="number"
                    name="row-{i}-value"
                    class="w-24 rounded border border-transparent bg-transparent px-1 py-0.5 tabular-nums text-foreground outline-none [appearance:textfield] hover:border-border focus:border-ring [&::-webkit-inner-spin-button]:appearance-none"
                    oninput={(e) => (row.value = numberOf(e.currentTarget.value))}
                  /></td
                >{/if}{#each columns as s (s.key)}<td class="px-1 py-0.5"
                  ><input
                    {@attach shows(() => row[s.key], true)}
                    type="number"
                    name="row-{i}-{s.key}"
                    class="w-20 rounded border border-transparent bg-transparent px-1 py-0.5 tabular-nums text-foreground outline-none [appearance:textfield] hover:border-border focus:border-ring [&::-webkit-inner-spin-button]:appearance-none"
                    oninput={(e) => (row[s.key] = numberOf(e.currentTarget.value))}
                  /></td
                >{/each}<td class="px-1 text-right"
                ><button
                  type="button"
                  class="rounded px-1 text-muted-foreground transition-colors hover:text-destructive"
                  aria-label="Delete row {i + 1}"
                  onclick={() => removeRow(c, i)}
                >
                  <DitherIcon name="Trash" size={12} strokeWidth={1.5} />
                </button></td
              ></tr
            >{/each}
        </tbody>
      </table>
    </div>
  </div>{/if}
