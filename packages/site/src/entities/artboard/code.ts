// A frame as the files a reader takes away: a Svelte component (`.svelte`)
// in their styling system, and the stylesheet it imports when that system
// keeps one (CSS, CSS Modules). One writer for the export dialog and the
// agent's `code.get`.
import { restyleSvelte, type Sheet, type Styling } from "@dither-ui/restyle"
import { chartCode } from "@/entities/chart/model/codegen"
import { widgetCode } from "@/entities/widget/model/codegen"
import { fileBase } from "./model/name"
import type { Artboard } from "./model/types"

type FrameCode = { file: string; code: string; sheet: Sheet | null }

export function frameCode(a: Artboard, system: Styling): FrameCode {
  const base = fileBase(a.name)
  const plain = a.widget ? widgetCode(a.widget, { w: a.w, h: a.h }) : chartCode(a.chart)
  return { file: `${base}.svelte`, ...restyleSvelte(plain, system, base) }
}

/** Both files as one text to read: the stylesheet under the component,
 * under its file's name (as `restyle(…)` shows one). */
export const shown = (f: FrameCode): string =>
  f.sheet ? `${f.code.replace(/\s+$/, "")}\n\n/* ${f.sheet.file} */\n${f.sheet.text}` : f.code
