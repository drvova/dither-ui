<!-- The panel beside the canvas: the selection's properties and the
  project's layers, a tab each, the choice remembered for the next visit. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { STORAGE_KEYS } from "@/shared/config/storage"
  import { readJson, writeJson } from "@/shared/lib/storage"
  import Inspector from "@/widgets/inspector/Inspector.svelte"
  import LayerTree from "@/widgets/layer-tree/LayerTree.svelte"
  import "./StudioPanel.css"

  type Tab = "properties" | "layers"
  const TABS: { id: Tab; label: string }[] = [
    { id: "properties", label: "Properties" },
    { id: "layers", label: "Layers" },
  ]

  // A server render knows no choice: the kept one comes back as it mounts.
  let tab = $state<Tab>("properties")
  onMount(() => {
    tab = readJson(STORAGE_KEYS.panelTab) === "layers" ? "layers" : "properties"
  })
  function pick(t: Tab) {
    if (t === tab) return
    tab = t
    writeJson(STORAGE_KEYS.panelTab, t)
  }

  function onKey(e: KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    pick(tab === "properties" ? "layers" : "properties")
    document.getElementById(`panel-tab-${tab}`)?.focus()
  }
</script>

<div class="studio-panel-scope panel">
  <div class="tabs" role="tablist" tabindex={-1} aria-label="Panel" onkeydown={onKey}>
    {#each TABS as t (t.id)}<button
        id="panel-tab-{t.id}"
        type="button"
        role="tab"
        class="tab"
        aria-selected={tab === t.id}
        aria-controls="panel-{t.id}"
        tabindex={tab === t.id ? 0 : -1}
        onclick={() => pick(t.id)}>{t.label}</button
      >{/each}
  </div>
  <div
    style:display={tab === "properties" ? undefined : "none"}
    id="panel-properties"
    role="tabpanel"
    aria-labelledby="panel-tab-properties"
    class="body"
  >
    <Inspector />
  </div>
  <div
    style:display={tab === "layers" ? undefined : "none"}
    id="panel-layers"
    role="tabpanel"
    aria-labelledby="panel-tab-layers"
    class="body layers"
  >
    <LayerTree />
  </div>
</div>
