// The site on SvelteKit: `npm run dev`, `npm run build`. Every page is
// prerendered to a static file by adapter-static, written where a static
// host serves it (`<path>/index.html`, the root layout's `trailingSlash`).
// The build's plugins are in `build/`.
import adapter from "@sveltejs/adapter-static"
import tailwindcss from "@tailwindcss/vite"
import { sveltekit } from "@sveltejs/kit/vite"
import { defineConfig } from "vite"
import { ALIASES } from "./build/aliases.ts"
import { exampleCatalog } from "./build/catalog.ts"
import { chunkModules } from "./build/chunk-modules.ts"
import { siteFacts } from "./build/facts.ts"
import { kitAdd } from "./build/kit-add.ts"
import { kitSources } from "./build/kit-sources.ts"
import { kitProps } from "./build/props.ts"
import { siteFiles } from "./build/site-files.ts"
import { standaloneScripts } from "./build/standalone.ts"
import { utilityMap } from "./build/utilities.ts"

/** Where the build writes the site. */
const OUT = ".output/public"

/** The site's base path (`/`, or `/dither-ui/` for a project page). */
const BASE = (process.env.BASE_PATH ?? "/").replace(/\/$/, "") as "" | `/${string}`

/** Files the pages link to that `build/postbuild.mjs` writes once they
 * stand (it reads the registry off the built Studio): the crawl, which runs
 * before it, leaves them alone. */
const MADE_AFTER_THE_PAGES = ["/agent/registry.json"]

export default defineConfig({
  plugins: [
    siteFacts(),
    tailwindcss(),
    utilityMap(),
    siteFiles(),
    kitSources(),
    kitAdd(),
    kitProps(),
    exampleCatalog(),
    standaloneScripts(),
    chunkModules(),
    sveltekit({
      adapter: adapter({ pages: OUT, assets: OUT, strict: true }),
      files: {
        appTemplate: "src/app.html",
        hooks: { server: "src/hooks.server", client: "src/hooks.client" },
        assets: "public",
      },
      paths: { base: BASE, relative: false },
      prerender: {
        // A link to nothing fails the build, save the files made after it.
        handleHttpError: ({ status, path, message }) => {
          const at = path.slice(BASE.length)
          if (status === 404 && MADE_AFTER_THE_PAGES.includes(at)) return
          throw new Error(message)
        },
        handleMissingId: "fail",
      },
    }),
  ],
  resolve: { alias: ALIASES },
  server: { fs: { allow: ["../.."] } },
})
