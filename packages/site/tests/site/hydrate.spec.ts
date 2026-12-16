// @vitest-environment node
// The built pages hydrate over their own bytes whatever a reader kept: the
// server prints every page with the defaults, so a part that reads a stored
// choice while it renders (and not from `onMount`) gives a reader whose
// choice differs other markup than the page holds, and Svelte throws the
// page away. Read in Chromium over the built site, with every choice a
// reader can keep set away from its default.
import { existsSync } from "node:fs"
import { join } from "node:path"
import { type Browser, chromium } from "playwright-core"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { findChromium, listen } from "@dither-ui/tasks"
import { STORAGE_KEYS } from "@/shared/config/storage"

const OUT = join(import.meta.dirname, "../../.output/public")

/** Each choice a reader keeps, set to what no page prints by default. */
const KEPT: Record<string, string> = {
  [STORAGE_KEYS.theme]: "light",
  [STORAGE_KEYS.sounds]: "off",
  [STORAGE_KEYS.styling]: "css",
}

describe.skipIf(!existsSync(join(OUT, "index.html")))("the built pages, hydrated", () => {
  let browser: Browser
  let server: Awaited<ReturnType<typeof listen>>
  beforeAll(async () => {
    server = await listen(OUT, "/")
    browser = await chromium.launch({ executablePath: findChromium() })
  })
  afterAll(async () => {
    await browser?.close()
    await server?.close()
  })

  it.each(["/", "/docs/", "/docs/box/", "/studio/"])(
    "hydrates %s over its bytes with every kept choice away from its default",
    { timeout: 60000 },
    async (path) => {
      const context = await browser.newContext()
      await context.addInitScript((kept) => {
        for (const [key, value] of Object.entries(kept)) localStorage.setItem(key, value)
      }, KEPT)
      const page = await context.newPage()
      const said: string[] = []
      page.on("console", (m) => said.push(m.text()))
      page.on("pageerror", (e) => said.push(e.message))
      await page.goto(server.origin + path, { waitUntil: "load" })
      await page.waitForTimeout(1500)
      await context.close()
      expect(said.filter((s) => /hydrat|Illegal invocation/i.test(s))).toEqual([])
    },
  )
})
