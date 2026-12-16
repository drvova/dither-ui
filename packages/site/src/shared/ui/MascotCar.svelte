<!-- The mascot at the wheel of its car (`car.ts`): one picture on one cell
  grid, the car in the ink around it with its ember stripe, door diamond
  and tail light, the mascot behind the windscreen. `size` is its height in
  px. While `driving` its wheels turn; parked, they rest. Its motion is its
  stylesheet's, no script: what the wheels' turns share is drawn once, each
  turn's own spokes a group the stylesheet shows in its quarter of a turn
  (`MascotCar.css`, as the mascot's rotor steps), held still under reduced
  motion. Decorative: what it stands beside says what it means. -->
<script lang="ts" module>
  import { type CarInk, DRIVEN_H, DRIVEN_TOP, DRIVEN_W, drivenCells, WHEEL_STEPS } from "@/shared/ui/car"
  import { runPaths, stepCells } from "@/shared/ui/cells"

  const SIGNAL = "var(--signal, var(--swatch-orange))"
  /** A car cell's paint: the body a shade under the ink so its lights read
   * brighter, the glass and the tyres fainter, the stripe and lights in ember. */
  const PAINT: Record<CarInk, { fill: string; opacity?: number }> = {
    body: { fill: "currentColor", opacity: 0.82 },
    light: { fill: "currentColor" },
    glass: { fill: "currentColor", opacity: 0.32 },
    tyre: { fill: "currentColor", opacity: 0.42 },
    ember: { fill: SIGNAL },
  }
  type Cell = ReturnType<typeof drivenCells>[number]
  const paintOf = (c: Cell) => ("driver" in c ? (c.ink === "ember" ? "ember" : "light") : c.ink)
  const painted = (cells: readonly Cell[]) =>
    runPaths(cells, paintOf).map((p) => ({ d: p.d, ...PAINT[p.paint as CarInk] }))

  const STEPPED = stepCells(
    Array.from({ length: WHEEL_STEPS }, (_, turn) => drivenCells(turn)),
    paintOf,
  )
  /** The picture's still part, and each wheel turn's own cells, a path a paint. */
  const STILL = painted(STEPPED.still)
  const TURNS = STEPPED.steps.map(painted)
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { MascotCarProps } from "./props"
  import "./MascotCar.css"

  let { size, driving = false, class: className, ...rest }: MascotCarProps = $props()
</script>

<svg
  {...rest}
  class={cn("mascot-car-scope mascot-car", className)}
  data-driving={driving ? "" : undefined}
  viewBox={`0 ${DRIVEN_TOP} ${DRIVEN_W} ${DRIVEN_H}`}
  height={size}
  width={(size * DRIVEN_W) / DRIVEN_H}
  aria-hidden="true"
  focusable="false"
  shape-rendering="crispEdges"
>{#each STILL as p, i (i)}<path d={p.d} fill={p.fill} fill-opacity={p.opacity} />{/each}{#each TURNS as paths, turn (turn)}<g
      class="car-turn"
      style:--turn={turn}
      >{#each paths as p, i (i)}<path d={p.d} fill={p.fill} fill-opacity={p.opacity} />{/each}</g
    >{/each}</svg>
