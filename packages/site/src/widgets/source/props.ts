// The source widget's props: its components' props, which a `.svelte` file
// cannot export to the type checker.
import type { Component } from "svelte"
import type { Styling, Sheet } from "@/shared/lib/restyle"
import type { SourceContext } from "./model/files"
import type { RunResult } from "./model/run"

export type RunViewProps = { component: Component<Record<string, never>> }

export type EditorApi = {
  /** Put the caret at a 1-based line and column and focus the editor. */
  reveal(line: number, column?: number): void
}

export type EditorProps = {
  label: string
  describedby?: string
  modelValue: string
  onUpdateModelValue?: (text: string) => void
  onRun?: () => void
  ref?: (api: EditorApi) => void
}

export type SourcePanelProps = {
  /** The snippet as written (Svelte with Tailwind's classes). */
  code: string
  /** The snippet in the reader's styling system, and the stylesheet it
   * imports, named after its file. */
  translate: (code: string, name?: string) => { code: string; sheet: Sheet | null }
  styling: Styling
  context: SourceContext
  onRun?: (result: RunResult) => void
}
