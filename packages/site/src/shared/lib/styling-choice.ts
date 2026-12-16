// The reader's styling system as Svelte reads it (`restyle.ts` holds it):
// what shows the choice re-renders as it changes, wherever it was changed.
import { createSubscriber } from "svelte/reactivity"
import { styling, type Styling, watchStyling } from "./restyle"

const follow = createSubscriber((update) => watchStyling(update))

/** The reader's styling system, read where it shows. */
export function chosenStyling(): Styling {
  follow()
  return styling()
}
