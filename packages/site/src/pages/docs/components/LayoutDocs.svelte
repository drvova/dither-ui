<script module lang="ts">
  import DemoCard from "../DemoCard.svelte"
  import PropsTable from "../PropsTable.svelte"
  import { kitTable, type PropRow } from "../props-table"
  import shellProps from "virtual:dither-props/DitherShell"
  import railProps from "virtual:dither-props/DitherRail"
  import consoleProps from "virtual:dither-props/DitherConsole"
  import canvasProps from "virtual:dither-props/DitherCanvas"
  import gridProps from "virtual:dither-props/DitherGrid"
  import infiniteCanvasProps from "virtual:dither-props/DitherInfiniteCanvas"
  import DocSection from "../DocSection.svelte"
  import DitherShellExample from "./examples/dither-shell.svelte"
  import ditherShellCode from "./examples/dither-shell.svelte?raw"
  import RailExample from "./examples/rail.svelte"
  import railCode from "./examples/rail.svelte?raw"
  import ConsoleExample from "./examples/console.svelte"
  import consoleCode from "./examples/console.svelte?raw"
  import CanvasExample from "./examples/canvas.svelte"
  import canvasCode from "./examples/canvas.svelte?raw"
  import GridExample from "./examples/grid.svelte"
  import gridCode from "./examples/grid.svelte?raw"
  import InfiniteCanvasExample from "./examples/infinite-canvas.svelte"
  import infiniteCanvasCode from "./examples/infinite-canvas.svelte?raw"

  export const API: Record<string, PropRow[]> = {
    shell: kitTable(shellProps, { join: [["topbar", "aside", "statusbar", "children"]] }),
    rail: kitTable(railProps, { join: [["header", "footer", "children"]] }),
    console: kitTable(consoleProps),
    canvas: kitTable(canvasProps),
    grid: kitTable(gridProps),
    infinite: kitTable(infiniteCanvasProps, { join: [["minZoom", "maxZoom"]] }),
  }
</script>

<!-- Shell --><DocSection id="dither-shell"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >The app frame: topbar over an aside + content pair, statusbar under, every region a prop. Below, a whole SaaS
    dashboard from the layout family: rail, canvas, grid, sparkline cards, a live console.</p
  ><DemoCard code={ditherShellCode}><DitherShellExample /></DemoCard><PropsTable rows={API.shell} /></DocSection
><!-- Rail --><DocSection id="rail"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >The permanent icon rail as a first-class piece. It provides the sidebar's collapsed context, so plain sidebar items
    fold their labels with zero extra props. Tooltips carry the words.</p
  ><DemoCard code={railCode}><RailExample /></DemoCard><PropsTable rows={API.rail} /></DocSection
><!-- Console --><DocSection id="console"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >A monospace log surface: lines tint by level, follow mode pins the newest output, the caret blinks politely. Run
    the deploy and watch it stream.</p
  ><DemoCard code={consoleCode}><ConsoleExample /></DemoCard><PropsTable rows={API.console} /></DocSection
><!-- Canvas --><DocSection id="canvas"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >The work surface a dashboard sits on: a dotted or ruled field inked with the border token, content floating above.</p
  ><DemoCard code={canvasCode}><CanvasExample /></DemoCard><PropsTable rows={API.canvas} /></DocSection
><!-- Grid --><DocSection id="grid"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >Dashboard columns without media queries: cards auto-fit to a minimum width, or take a deliberate fixed count. Drag
    the number and watch the flow.</p
  ><DemoCard code={gridCode}><GridExample /></DemoCard><PropsTable rows={API.grid} /></DocSection
><!-- Infinite canvas --><DocSection id="infinite-canvas"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >A pannable, zoomable work surface: drag to pan, wheel to zoom toward the cursor, and the dot field rides the same
    transform so space feels real. The zoom is two-way: zoom with onUpdateZoom.</p
  ><DemoCard code={infiniteCanvasCode}><InfiniteCanvasExample /></DemoCard><PropsTable
    rows={API.infinite}
  /></DocSection
>
