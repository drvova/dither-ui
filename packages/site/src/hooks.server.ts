// Every page rendered into the shell the site's pages share (`app/shell.ts`),
// written into the template's own slots (`app.html`).
import type { Handle } from "@sveltejs/kit"
import { base } from "$app/paths"
import { shell } from "@/app/shell"
import michroma from "@/shared/fonts/michroma-latin.woff2?url"
import { appPathname } from "@/shared/lib/routes"

export const handle: Handle = ({ event, resolve }) => {
  const parts = shell(appPathname(event.url.pathname), `${base}/`, michroma)
  return resolve(event, {
    transformPageChunk: ({ html }) =>
      html.replace("%dither.root%", parts.root).replace("%dither.head%", parts.head).replace("%dither.end%", parts.end),
  })
}
