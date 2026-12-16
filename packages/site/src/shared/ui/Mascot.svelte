<!-- The mascot (`mascot.ts`): the brand's diamond come alive, its parts the
  sprite's (`sprite.ts`) in the ink around it with an ember heart and
  antenna tips. `size` is its height in px. Its motion is its stylesheet's,
  no script: `alive` lets it blink now and then, a pointer on it makes it
  hop, and posed to fly its rotor turns, all held still under reduced
  motion. Decorative: what it stands beside says what it means. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { EYE, MASCOT_H, MASCOT_ROTOR_STEPS, MASCOT_W } from "@/shared/ui/mascot"
  import { MASCOT_SYMBOLS, spriteRef } from "@/shared/ui/sprite"
  import type { MascotProps } from "./props"
  import "./Mascot.css"

  let { size, pose = "idle", alive = false, class: className, ...rest }: MascotProps = $props()

  const TURNS = Array.from({ length: MASCOT_ROTOR_STEPS }, (_, turn) => turn)
</script>

<svg
  {...rest}
  class={cn("mascot-scope mascot", className)}
  data-pose={pose}
  data-alive={alive ? "" : undefined}
  viewBox={`0 0 ${MASCOT_W} ${MASCOT_H}`}
  height={size}
  width={(size * MASCOT_W) / MASCOT_H}
  aria-hidden="true"
  focusable="false"
  shape-rendering="crispEdges"
><g class="mascot-fig"
    >{#if pose === "fly"}{#each TURNS as turn (turn)}<use
          class="mascot-turn"
          style:--turn={turn}
          href={spriteRef(MASCOT_SYMBOLS.rotor(turn))}
        />{/each}{:else}<use
        href={spriteRef(pose === "wave" ? MASCOT_SYMBOLS.wave : MASCOT_SYMBOLS.antennae)}
      />{/if}<use href={spriteRef(MASCOT_SYMBOLS.body)} /><rect
      class="mascot-lid"
      x={EYE[0]}
      y={EYE[1]}
      width="1"
      height="1"
      fill="currentColor"
    /><use class="mascot-feet" href={spriteRef(MASCOT_SYMBOLS.feet)} /></g
  ></svg>
