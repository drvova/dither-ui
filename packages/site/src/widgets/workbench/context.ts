// The workbench a preview's parts draw for: `Workbench.svelte` provides
// its controller, each part under it reads it.
import { getContext, setContext } from "svelte"
import type { Bench } from "./bench.svelte"

const BENCH = Symbol("bench")

/** Give the parts under this component the workbench. */
export const provideBench = (bench: Bench) => setContext(BENCH, bench)

/** The workbench of the preview this component draws for. */
export function useBench(): Bench {
  const bench = getContext<Bench | undefined>(BENCH)
  if (!bench) throw new Error("useBench() outside a Workbench")
  return bench
}
