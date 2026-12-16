// The Svelte layer's component specs (`tests/svelte/`), in jsdom with
// Svelte's browser build; Solid's beside it, for the specs that hold the
// two layers to the same output while the port runs.
import { svelte } from "@sveltejs/vite-plugin-svelte"
import solid from "vite-plugin-solid"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [solid(), svelte()],
  resolve: { conditions: ["development", "browser"] },
  test: { environment: "jsdom", include: ["tests/svelte/**/*.spec.ts"] },
})
