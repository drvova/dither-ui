<!-- One plate of the series (`plate.ts`): a sheet of its own proportion on
  the page's width, on the page's own ground: the heat (`heat.ts`, the
  close's material) prints a cloud above its clear band and one below,
  through the plate's own printer's screen, still, dissolving at every edge,
  so the plate is a passage of the page and never a box; the brand
  (`BrandGather`) stands in the clear band, pulled in from the right edge
  where the plate is narrow, and gathers there once as the plate comes into
  view, while the tone prints in through the kit's reveal (the lights
  coming on). It holds as a scene (`Plate.css`, the run's view timeline): a
  run a little taller than the plate, the plate pinned in the viewport's
  middle through it, scaling up into place as the reader scrolls, then let
  go. Decorative. -->
<script lang="ts" module>
  import { LOCKUP_SIZE } from "./brand"

  const pct = (f: number) => `${f * 100}%`

  const CELL = 4
  const WIDTH = LOCKUP_SIZE.width * CELL
  const HALF = 3.5 * CELL
</script>

<script lang="ts">
  import { DitherReveal, DitherScreen } from "@dither-ui/kit"
  import BrandGather from "./BrandGather.svelte"
  import HeatPrint from "./HeatPrint.svelte"
  import { PLATES, plateField, sceneOf } from "./plate"
  import "./Plate.css"

  /** The plate by its row in the table. */
  let { plate: name }: { plate: keyof typeof PLATES } = $props()
  const plate = $derived(PLATES[name])
  const field = $derived(plateField(plate))
</script>

<div class="plate-scope plate-run" style:--aspect={plate.aspect} aria-hidden="true"
  ><div class="plate-pin"
    ><div class="plate"
      ><DitherScreen screen={plate.screen}
        ><DitherReveal class="plate-print" duration={0.72} easing="glide"
          ><HeatPrint paused {field} grain={plate.grain} /></DitherReveal
        ></DitherScreen
      ><BrandGather
        class="plate-lockup"
        scene={(height) => sceneOf(plate, height)}
        style={`left: clamp(16px, calc(${pct(plate.mark[0])} - ${HALF}px), calc(100% - ${WIDTH + 16}px)); top: calc(${pct(plate.mark[1])} - ${HALF}px);`}
      /></div
    ></div
  ><div class="plate-hold"></div></div
>
