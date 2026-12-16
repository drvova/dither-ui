// Svelte's binding of `watchVisibility` (`engine/visibility.ts`, where the
// behaviour lives): watched from mount to unmount. Returns whether the
// element is on screen and under no cover; `onWake` fires as it re-enters.

import { onMount } from "svelte"
import { watchVisibility } from "@dither-ui/kit/engine/visibility.ts"

export function useCanvasVisibility(el: () => Element | null | undefined, onWake?: () => void): () => boolean {
  const v = watchVisibility(el, onWake)
  onMount(() => {
    v.mount()
    return v.dispose
  })
  return v.visible
}
