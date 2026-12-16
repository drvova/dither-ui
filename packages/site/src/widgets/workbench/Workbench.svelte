<!--
  The workbench of one preview (after Kobra's component workbench and its
  Mesurer tray): the overlay mounted into the preview frame (`Stage`: the
  one SVG layer of layout grid and guides, measurements, annotations and
  rulers, the pointer surface under it, the note being written, the comment
  keys and threads, the loupe and the tray) and, under the frame, the
  readout and the motion, responsive and settings panels.
-->
<script lang="ts">
  import { mount, onMount, unmount } from "svelte"
  import { createBench } from "./bench.svelte"
  import { provideBench } from "./context"
  import type { WorkbenchProps } from "./props"
  import Stage from "./Stage.svelte"
  import Motion from "./ui/Motion.svelte"
  import Readout from "./ui/Readout.svelte"
  import Responsive from "./ui/Responsive.svelte"
  import Settings from "./ui/Settings.svelte"
  import "./Workbench.css"

  let props: WorkbenchProps = $props()
  // One controller for the life of the mount: the frame it is given is the
  // frame it keeps.
  // svelte-ignore state_referenced_locally
  const b = createBench({
    host: props.host,
    content: props.content,
    card: props.card,
    key: props.benchKey,
    section: props.section,
    title: props.title,
    url: props.url,
    exit: () => props.onExit?.(),
    send: props.send,
  })
  provideBench(b)
  // svelte-ignore state_referenced_locally
  props.ref?.({ bench: b })

  onMount(() => {
    // The overlay lives in the frame, not here: mounted there, it is the
    // frame's own child.
    const stage = mount(Stage, { target: b.o.host, props: { bench: b } })
    return () => void unmount(stage)
  })
</script>

<Readout />{#if b.toggles.motion}<Motion />{/if}{#if b.toggles.responsive}<Responsive
    render={props.render}
  />{/if}{#if b.panel() === "settings"}<Settings />{/if}
