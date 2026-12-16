// The workbench's props: what a preview hands its workbench
// (`Workbench.svelte`) and what the stage's overlay takes (`Stage.svelte`).
import type { Snippet } from "svelte"
import type { Bench } from "./bench.svelte"

export type WorkbenchProps = {
  host: HTMLElement
  content: HTMLElement
  card: HTMLElement
  benchKey: string
  section: string
  title: string
  url: string
  /** The preview again, for the responsive frames. */
  render?: Snippet
  /** Where K sends the feedback when there is an agent to take it. */
  send?: (markdown: string) => void
  onExit?: () => void
  /** Hands the host the controller, once it stands. */
  ref?: (api: WorkbenchApi) => void
}

/** What a host may hold of a workbench: its controller. */
export type WorkbenchApi = { bench: Bench }

export type StageProps = { bench: Bench }
