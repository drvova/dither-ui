// The kit's component specs (`tests/svelte/`), in jsdom with Svelte's
// browser build. The framework-free specs beside them (`tests/*.spec.ts`)
// run with `rs test` at the workspace root.
import { svelte } from "@sveltejs/vite-plugin-svelte"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [svelte()],
  resolve: { conditions: ["development", "browser"] },
  test: { environment: "jsdom", include: ["tests/svelte/**/*.spec.ts"] },
})
