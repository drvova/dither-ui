// The site on SvelteKit: every page prerendered to a static file by
// adapter-static, written where a static host serves it
// (`<path>/index.html`, the root layout's `trailingSlash`). The routes are
// `src/routes-kit/` while the SolidStart site still builds from
// `src/routes/`; the rest of `src/` is the one FSD tree both read.
import adapter from "@sveltejs/adapter-static"

/** Where the build writes the site. */
const OUT = ".output-kit/public"

/** @type {import("@sveltejs/kit").Config} */
export default {
  kit: {
    adapter: adapter({ pages: OUT, assets: OUT, strict: true }),
    files: {
      routes: "src/routes-kit",
      appTemplate: "src/app.html",
      hooks: { server: "src/hooks.server" },
      assets: "public",
    },
    alias: { "@": "src" },
    paths: { base: (process.env.BASE_PATH ?? "/").replace(/\/$/, ""), relative: false },
    prerender: { handleHttpError: "fail", handleMissingId: "fail" },
  },
}
