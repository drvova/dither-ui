// The site on SvelteKit: `npm run dev`, `npm run build`. Every page is
// prerendered to a static file by adapter-static, written where a static
// host serves it (`<path>/index.html`, the root layout's `trailingSlash`).
// The build's plugins are in `build/`.
import adapter from "@sveltejs/adapter-static"
import tailwindcss from "@tailwindcss/vite"
import { sveltekit } from "@sveltejs/kit/vite"
import { defineConfig } from "vite"
import { ALIASES } from "./build/aliases.ts"
import { siteFacts } from "./build/facts.ts"
import { siteFiles } from "./build/site-files.ts"
import { utilityMap } from "./build/utilities.ts"

/** Where the build writes the site. */
const OUT = ".output/public"

/** The site's base path (`/`, or `/dither-ui/` for a project page). */
const BASE = (process.env.BASE_PATH ?? "/").replace(/\/$/, "") as "" | `/${string}`

/** Files the pages link to that `build/postbuild.mjs` writes once they
 * stand (it reads the registry off the built Studio): the crawl, which runs
 * before it, leaves them alone. */
const MADE_AFTER_THE_PAGES = ["/agent/registry.json"]

/** The pages another step of the port brings back (the docs, the Studio):
 * until they stand, a link to one is let through. Remove once they do. */
const NOT_PORTED_YET = /^\/(docs|studio)(\/|$)/

export default defineConfig({
  plugins: [
    siteFacts(),
    tailwindcss(),
    utilityMap(),
    siteFiles(),
    sveltekit({
      adapter: adapter({ pages: OUT, assets: OUT, strict: true }),
      files: {
        appTemplate: "src/app.html",
        hooks: { server: "src/hooks.server", client: "src/hooks.client" },
        assets: "public",
      },
      paths: { base: BASE, relative: false },
      prerender: {
        // A link to nothing fails the build, save the files made after it
        // and the pages not ported yet.
        handleHttpError: ({ status, path, message }) => {
          const at = path.slice(BASE.length)
          if (status === 404 && (MADE_AFTER_THE_PAGES.includes(at) || NOT_PORTED_YET.test(at))) return
          throw new Error(message)
        },
        handleMissingId: "fail",
      },
    }),
  ],
  resolve: { alias: ALIASES },
  server: { fs: { allow: ["../.."] } },
})
