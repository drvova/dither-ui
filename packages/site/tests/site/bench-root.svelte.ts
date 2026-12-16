// A workbench controller outside any component, in an effect root of its
// own (as a host that is not a component would run one): `fn` reads it,
// the return disposes it.
import { type Bench, createBench } from "@/widgets/workbench/bench.svelte"
import type { BenchOptions } from "@/widgets/workbench/model/state.svelte"

export const benchOutside = (o: BenchOptions, fn: (b: Bench) => void): (() => void) =>
  $effect.root(() => fn(createBench(o)))
