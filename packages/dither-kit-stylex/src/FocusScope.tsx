// Generated from @dither-ui/kit/solid/FocusScope.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { type JSX, mergeProps, onCleanup, onMount, splitProps } from "solid-js"
import { reachableIn, scopeTab } from "@dither-ui/kit/engine/keys.ts"
import { cn, type StyleProp } from "./lib"

type Own = {
  autofocus?: boolean
  trapped?: boolean
  restoreFocus?: boolean
  class?: string
  xstyle?: StyleProp
}

export type FocusScopeProps = Own & Omit<JSX.HTMLAttributes<HTMLDivElement>, keyof Own>

/** Focus management for overlays and popovers:
 * `autofocus` moves focus into the scope on mount (first focusable, else the
 * scope itself), `trapped` keeps Tab/Shift+Tab cycling inside it, and
 * `restoreFocus` hands focus back to whatever had it before — the a11y
 * contract every modal in this kit already obeys. */
export default function FocusScope(raw: FocusScopeProps) {
  const merged = mergeProps({ autofocus: true, trapped: true, restoreFocus: true }, raw)
  const [props, rest] = splitProps(merged, ["autofocus", "trapped", "restoreFocus", "class", "xstyle", "children"])

  let root: HTMLDivElement | undefined
  let previous: HTMLElement | null = null

  function onKeyDown(event: KeyboardEvent) {
    if (props.trapped && root) scopeTab(event, root)
  }

  onMount(() => {
    previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    // Heard on the element itself, never through Solid's delegation: a key
    // pressed in a portal opened from inside this scope (a nested drawer)
    // must not reach this trap, as it does not in the page's own tree.
    const scope = root
    scope?.addEventListener("keydown", onKeyDown)
    if (props.autofocus) {
      queueMicrotask(() => {
        const items = root ? reachableIn(root) : []
        if (items.length > 0) items[0].focus()
        else root?.focus()
      })
    }
    onCleanup(() => {
      scope?.removeEventListener("keydown", onKeyDown)
      if (props.restoreFocus && previous && previous.isConnected) previous.focus()
    })
  })

  return (
    <div {...rest} ref={(el) => (root = el)} tabindex="-1" class={cn(null, props.xstyle, props.class)}>
      {props.children}
    </div>
  )
}
