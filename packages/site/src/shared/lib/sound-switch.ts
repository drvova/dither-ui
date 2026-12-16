// The sounds switch as Svelte reads it (`sound.ts` holds it): what shows
// the switch re-renders as it turns, wherever it was turned from.
import { createSubscriber } from "svelte/reactivity"
import { restoreSounds, sounds, watchSounds } from "./sound"

const follow = createSubscriber((update) => watchSounds(update))

/** Whether interface sounds are on, read where it shows (the stored
 * choice is taken first, once). */
export function soundsOn(): boolean {
  follow()
  restoreSounds()
  return sounds()
}
