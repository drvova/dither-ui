// A docs snippet as the reader reads it. Snippets are written in Svelte,
// with Tailwind's classes; the reader of this site sees them in the styling
// system they picked.
import { restyle, restyleSvelte, type Sheet, type Styling, styling } from "@/shared/lib/restyle"

/** A docs snippet as the reader reads it, in their styling system (the
 * file's stylesheet under it, named): the one given, which a component reads
 * where it shows (`chosenStyling`) so the snippet follows the switch. */
export const docsCode = (code: string, system: Styling = styling()): string => restyle(code, system)

/** The same snippet as the files the reader takes: the code, and the
 * stylesheet it imports on CSS or CSS Modules, named after it. */
export const docsFiles = (code: string, name?: string): { code: string; sheet: Sheet | null } =>
  restyleSvelte(code, styling(), name)
