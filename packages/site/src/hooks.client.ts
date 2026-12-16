// What runs in the browser before the page hydrates. The hand the reader
// reaches with, so what opens under a finger raises no on-screen keyboard
// and rings nothing (`shared/lib/hand.ts`). An old hash link (`/#/docs/<id>`,
// `/#/studio/...`, `/docs#/docs/<id>`) leaves for the page it names, in
// place of the entry it came by; any other page hydrates once its
// stylesheets stand. The page transition, the press and every motion of
// the site's own are its stylesheets' (`app/styles.css`): nothing here
// moves anything.
import type { ClientInit } from "@sveltejs/kit/hooks"
import { sheetsReady } from "@/app/sheets-ready"
import { installHand } from "@/shared/lib/hand"
import { legacyAt } from "@/shared/lib/legacy"
import { appPathname, routePath } from "@/shared/lib/routes"

export const init: ClientInit = async () => {
  installHand()
  const legacy = legacyAt(appPathname(), location.hash)
  if (legacy) location.replace(routePath(legacy))
  else await sheetsReady()
}
