<!-- A part of the landing that comes later (`parts.ts`): its code is a chunk
  of its own, loaded as the part nears the view (`NEAR` ahead; without an
  observer, at once), never with the page's first load. It stands in a
  host, `<div data-later>`. A part the server prints (`printed`) is in the
  page's bytes inside its host as the server wrote it (its ids under the
  host's own, its canvases baked by the post-build); the browser adopts
  that host as it stands (an `{@html}` it never rewrites) until the chunk
  is in, then hydrates the part where it stands, under the page's
  contexts, so the canvas the bake is on takes over with the same pixels.
  One without, or one rendered in a browser first, mounts into its empty
  host. `props` may be getters: the part follows them. -->
<script lang="ts" generics="P extends Record<string, unknown>">
  import { getAllContexts, hydrate, onMount, unmount } from "svelte"
  import { render } from "svelte/server"
  import { NEAR, type Part, printedOf, sighted } from "./parts"

  let { part, props, class: className = "" }: { part: Part<P>; props: P; class?: string } = $props()

  const id = $props.id()
  const context = getAllContexts()
  const attr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
  // The host, holding on a server what it prints there. The host is the
  // `{@html}`'s one node, so a browser hydrating the page adopts it whole,
  // whatever the part printed inside.
  const host = $derived.by(() => {
    const open = `<div${className ? ` class="${attr(className)}"` : ""} data-later="${attr(id)}">`
    if (!import.meta.env.SSR) return `${open}</div>`
    const printed = printedOf(part)
    return `${open}${printed ? render(printed, { props, context, idPrefix: `${id}-` }).body : ""}</div>`
  })

  onMount(() => {
    const target = document.querySelector<HTMLElement>(`[data-later="${id}"]`)
    if (!target) return
    let gone = false
    let shown: ReturnType<typeof hydrate> | undefined
    let io: IntersectionObserver | undefined
    const wake = () => {
      io?.disconnect()
      void part.load().then(({ default: Loaded }) => {
        if (!gone) shown = hydrate(Loaded, { target, props, context })
      })
    }
    if (typeof IntersectionObserver === "undefined") wake()
    else {
      io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && wake(), { rootMargin: NEAR })
      for (const el of sighted(target)) io.observe(el)
    }
    return () => {
      gone = true
      io?.disconnect()
      if (shown) void unmount(shown)
    }
  })
</script>

<!-- svelte-ignore hydration_html_changed -->
{@html host}
