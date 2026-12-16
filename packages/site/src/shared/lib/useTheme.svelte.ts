import { onMount } from "svelte"
import { storage } from "@/shared/lib/storage"
import { turnTheme, whenLoaded } from "@/shared/lib/theme"
import { STORAGE_KEYS } from "@/shared/config/storage"

/** Dark/light toggle on <html>. Defaults to dark (the dither aesthetic),
 * remembers the choice, and can print the new theme in over the old one
 * (`turn`): the one view transition the toggle starts, its motion all the
 * stylesheet's; at once without typed view transitions or under reduced
 * motion. Called while a component sets up: it mounts with it.
 *
 * The browser's own chrome (iOS Safari's bar) wears the page's ground in
 * the theme the reader picked, whatever the system's scheme: `ground` is
 * that ground as the page computes it (unset until the page has loaded),
 * for the page's own `theme-color` to carry. */
export function useTheme(): {
  readonly dark: boolean
  readonly ground: string | undefined
  toggle: () => void
  turn: () => void
} {
  let dark = $state(true)
  let ground = $state<string>()
  const tintChrome = () => {
    ground = getComputedStyle(document.body).backgroundColor || undefined
  }
  const apply = () => {
    document.documentElement.classList.toggle("dark", dark)
    tintChrome()
  }
  const persist = () => storage.set(STORAGE_KEYS.theme, dark ? "dark" : "light")

  const toggle = () => {
    dark = !dark
    apply()
    persist()
  }

  onMount(() => {
    const stored = storage.get(STORAGE_KEYS.theme)
    if (stored) dark = stored === "dark"
    document.documentElement.classList.toggle("dark", dark)
    // The tint reads the page's computed ground: inside the mount it forced
    // a style pass over the whole fresh page (583ms on the docs at 4x CPU);
    // once the page has loaded, styles are clean and the read free.
    whenLoaded(tintChrome)
  })
  return {
    get dark() {
      return dark
    },
    get ground() {
      return ground
    },
    toggle,
    /** The theme turned through the matrix, where the browser can. */
    turn: () => turnTheme(toggle),
  }
}
