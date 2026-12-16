// The site on SvelteKit (`svelte.config.js`), built beside the SolidStart
// site until the switch-over makes it the site: `npm run dev:kit`,
// `npm run build:kit`. The build's plugins come over from `vite.config.ts`
// as the pages that need them are ported.
import tailwindcss from "@tailwindcss/vite"
import { sveltekit } from "@sveltejs/kit/vite"
import { defineConfig } from "vite"
import { siteFacts } from "./build/facts.ts"

export default defineConfig({
  plugins: [siteFacts(), tailwindcss(), sveltekit()],
  server: { fs: { allow: ["../.."] } },
})
