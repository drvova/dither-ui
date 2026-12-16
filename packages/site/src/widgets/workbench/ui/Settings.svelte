<!--
  The workbench's settings (one set for every preview): the overlay's
  colours, the copy format, layout bands, snapping, measurements, keeping
  annotations, how stills are taken; restore the defaults; clear this
  preview's annotations.
-->
<script lang="ts" module>
  const COLORS: { key: "highlight" | "guide" | "annotate"; label: string }[] = [
    { key: "highlight", label: "highlight" },
    { key: "guide", label: "guides & distances" },
    { key: "annotate", label: "arrows & notes" },
  ]
  const TOGGLES: { key: "layout" | "snap" | "multiMeasure" | "persist"; label: string }[] = [
    { key: "layout", label: "padding, margin and gap bands" },
    { key: "snap", label: "snap guides and arrows to edges" },
    { key: "multiMeasure", label: "keep every Alt+S measurement" },
    { key: "persist", label: "keep annotations across visits" },
  ]
</script>

<script lang="ts">
  import { COLOR_FORMATS } from "@/shared/lib/inspect/color"
  import { canShareTab } from "@/widgets/workbench/model/capture"
  import { DEFAULT_SETTINGS, SWATCHES, swatch, type Swatch } from "@/widgets/workbench/model/settings"
  import { ICONS } from "@/widgets/workbench/model/tools"
  import { setSounds, sounds } from "@/shared/lib/sound"
  import { useBench } from "../context"
  import Icon from "./Icon.svelte"
  import "./Settings.css"

  const b = useBench()
  const setColor = (key: "highlight" | "guide" | "annotate", s: Swatch) => (b.settings[key] = s)
</script>

<section class="wb-settings settings-scope" aria-label="Workbench settings"
  ><header class="row"
    ><span class="micro">Settings</span><span class="dim">for every preview</span><span class="spacer"></span><button
      type="button"
      class="act"
      aria-label="Close settings"
      onclick={() => b.setPanel(null)}><Icon d={ICONS.close} size={12} /></button
    ></header
  >{#each COLORS as c (c.key)}<div class="row" role="radiogroup" aria-label={`${c.label} colour`}
      ><span class="label">{c.label}</span>{#each SWATCHES as s (s)}<button
          type="button"
          role="radio"
          class="chipsw"
          aria-checked={b.settings[c.key] === s}
          aria-label={s}
          style:background={swatch(s)}
          onclick={() => setColor(c.key, s)}
        ></button>{/each}</div
    >{/each}<div class="row"
    ><span class="label">copy colours as</span><div class="seg" role="group" aria-label="Colour format"
      >{#each COLOR_FORMATS as f (f)}<button
          type="button"
          aria-pressed={b.settings.format === f}
          onclick={() => (b.settings.format = f)}>{f}</button
        >{/each}</div
    ></div
  >{#each TOGGLES as t (t.key)}<label class="check"
      ><input
        checked={b.settings[t.key]}
        type="checkbox"
        onchange={(e) => (b.settings[t.key] = e.currentTarget.checked)}
      />{" "}{t.label}</label
    >{/each}<!-- The site's interface-sounds switch (the docs header has it too). --><label class="check"
    ><input checked={sounds()} type="checkbox" onchange={(e) => setSounds(e.currentTarget.checked)} /> interface sounds
    (the whole site)</label
  ><div class="row"
    ><span class="label">stills</span><div class="seg" role="group" aria-label="How stills are taken"
      ><button
        type="button"
        aria-pressed={b.settings.stills === "dom"}
        onclick={() => (b.settings.stills = "dom")}>render the page</button
      ><button
        type="button"
        aria-pressed={b.settings.stills === "screen"}
        disabled={!canShareTab()}
        onclick={() => (b.settings.stills = "screen")}>exact pixels (shares the tab)</button
      ></div
    ></div
  ><div class="row"
    ><span class="label">tray</span><div class="seg" role="group" aria-label="Where the tray docks"
      ><button
        type="button"
        aria-pressed={b.settings.tray === "bottom"}
        onclick={() => (b.settings.tray = "bottom")}>bottom</button
      ><button type="button" aria-pressed={b.settings.tray === "top"} onclick={() => (b.settings.tray = "top")}
        >top</button
      ></div
    ></div
  ><div class="row"
    ><button type="button" class="act" onclick={() => Object.assign(b.settings, DEFAULT_SETTINGS)}
      >Restore defaults</button
    ><button type="button" class="act" onclick={() => b.clearAll()}>Clear this preview's annotations</button></div
  ></section
>
