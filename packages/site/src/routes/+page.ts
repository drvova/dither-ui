// The landing: a server loads the parts it prints in place before it
// renders them (`pages/landing/parts.ts`); a browser loads each as it nears.
import { printParts } from "@/pages/landing/parts"

export const load = async () => {
  if (import.meta.env.SSR) await printParts()
}
