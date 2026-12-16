<script lang="ts">
  // What the chat shows when no bridge answers: the one line that starts it,
  // to copy, and the panel looking for it until it does (or a while passes).
  import { onMount } from "svelte"
  import { DitherIcon } from "@dither-ui/kit"
  import { copyText } from "@dither-ui/kit/engine"
  import { bridgeCommand } from "@/features/agent/acp"
  import { BRIDGE_FILE } from "@/features/agent"
  import { assetPath } from "@/shared/lib/routes"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import "./BridgeSetup.css"

  let { looking, url, onLook }: { looking: boolean; url: string; onLook?: () => void } = $props()

  // The page's own address is read once it is a page (never on a server).
  let page = $state<Location | null>(null)
  const command = $derived(
    page ? bridgeCommand(new URL(page.href), new URL(assetPath(BRIDGE_FILE), page.origin), url) : "",
  )
  let copied = $state(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  async function copy() {
    if (!(await copyText(command))) return
    copied = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied = false), 1600)
  }
  onMount(() => {
    page = location
    return () => clearTimeout(timer)
  })
</script>

<section class="bridge-setup-scope setup" aria-labelledby="bridge-setup-title">
  <div class="setup-head">
    <Mascot size={26} alive class="setup-mascot" />
    <h3 id="bridge-setup-title" class="setup-title">Start the bridge</h3>
  </div>
  <p class="setup-note">
    Your harness runs on your machine, signed in as you. The bridge connects it to this tab. Run this in the folder it
    should work in:
  </p>
  <div class="setup-line">
    <code class="setup-cmd">{command}</code>
    <button
      type="button"
      class="setup-copy"
      aria-label={copied ? "Copied" : "Copy the command"}
      title={copied ? "Copied" : "Copy the command"}
      onclick={copy}
    >
      <DitherIcon name={copied ? "Check" : "Copy"} size={13} strokeWidth={1.5} />
    </button>
  </div>
  <p class="setup-status" role="status">
    {#if looking}
      <span class="spin" aria-hidden="true"></span>Looking for it at {url}
    {:else}
      Stopped looking. <button type="button" class="setup-again" onclick={() => onLook?.()}>Look again</button>
    {/if}
  </p>
  <p class="setup-note">
    Working in a clone of dither-ui? <code>node bridge/dither-bridge.mjs</code> runs the same bridge.
  </p>
</section>
