// The sounds switch as Svelte reads it (`sound.ts` holds it): what shows
// the switch re-renders as it turns, wherever it was turned from.
import { createSubscriber } from "svelte/reactivity"
import { sounds, watchSounds } from "./sound"

const follow = createSubscriber((update) => watchSounds(update))

/** Whether interface sounds are on, read where it shows. The stored choice
 * is the switch's to restore, from `onMount`: read while a page hydrates,
 * a reader's "off" would render other markup than the server printed. */
export function soundsOn(): boolean {
  follow()
  return sounds()
}
