// The theme's rules both layers share: the head's script that sets the
// stored theme before the first paint, the view transition a turn prints
// through, and the wait for a loaded page before reading its computed
// ground.
import { STORAGE_KEYS } from "@/shared/config/storage"

/** The head's script on a page that turns with the reader's theme: the
 * stored theme on the root before the first paint, as `useTheme` sets it
 * when the app mounts (the bytes are rendered dark). */
export const THEME_HEAD_SCRIPT = `try{document.documentElement.classList.toggle("dark",localStorage.getItem(${JSON.stringify(STORAGE_KEYS.theme)})!=="light")}catch(e){}`

/** The view transition's type a theme turn runs as: the stylesheet prints
 * the new theme in over the old one through the Bayer matrix under it
 * (`app/styles.css`, `theme-print`). */
export const THEME_TURN = "theme"

type TurningDocument = Document & {
  startViewTransition?: (o: { update: () => void; types: string[] }) => unknown
}

/** Whether the browser takes a view transition with a type (Chromium 125,
 * Safari 18.2): one without types plays none and turns at once. */
const typed = () => typeof ViewTransition !== "undefined" && "types" in ViewTransition.prototype

/** Toggles the theme, printed in through the matrix where the browser
 * can: at once without typed view transitions or under reduced motion. */
export function turnTheme(toggle: () => void): void {
  const doc = document as TurningDocument
  if (!doc.startViewTransition || !typed() || matchMedia("(prefers-reduced-motion: reduce)").matches) return toggle()
  doc.startViewTransition({ update: toggle, types: [THEME_TURN] })
}

/** `then` once the page has loaded (now if it has). */
export function whenLoaded(then: () => void) {
  if (document.readyState === "complete") setTimeout(then)
  else addEventListener("load", () => setTimeout(then), { once: true })
}
