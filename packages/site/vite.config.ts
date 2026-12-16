// The site on SvelteKit: `npm run dev`, `npm run build`. Every page is
// prerendered to a static file by adapter-static, written where a static
// host serves it (`<path>/index.html`, the root layout's `trailingSlash`).
import adapter from "@sveltejs/adapter-static"
import tailwindcss from "@tailwindcss/vite"
import { sveltekit } from "@sveltejs/kit/vite"
import { defineConfig } from "vite"
import { ALIASES } from "./build/aliases.ts"
import { siteFacts } from "./build/facts.ts"

/** Where the build writes the site. */
const OUT = ".output/public"

export default defineConfig({
  plugins: [
    siteFacts(),
    tailwindcss(),
    sveltekit({
      adapter: adapter({ pages: OUT, assets: OUT, strict: true }),
      files: { appTemplate: "src/app.html", hooks: { server: "src/hooks.server" }, assets: "public" },
      paths: { base: (process.env.BASE_PATH ?? "/").replace(/\/$/, "") as "" | `/${string}`, relative: false },
      prerender: { handleHttpError: "fail", handleMissingId: "fail" },
    }),
  ],
  resolve: { alias: ALIASES },
  server: { fs: { allow: ["../.."] } },
})
