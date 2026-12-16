<script lang="ts">
  // The menus over the composer, one at a time: the commands on `/` and the
  // frames on `@` (listboxes the field announces; their option is the
  // composer's), the model the harness runs, the harness to start, and the
  // settings (the bridge's address and the harness's own).
  import { onMount } from "svelte"
  import { DitherIcon } from "@dither-ui/kit"
  import { isMark } from "@/shared/ui/marks"
  import ToolMark from "@/shared/ui/ToolMark.svelte"
  import { type HarnessMenus, msOf, tokensOf } from "../model/composer"
  import type { Slash } from "../model/slash"

  let props: HarnessMenus & {
    /** The command menu shows (open, with a match). */
    slash: boolean
    slashMatches: Slash[]
    slashIndex: number
    onSlash: (c: Slash) => void
    /** The frame menu shows (even with no frame left to add). */
    at: boolean
    atMatches: { id: string; name: string }[]
    atIndex: number
    onAt: (id: string) => void
  } = $props()

  /** The harness to run by a command of your own (the bridge's list aside). */
  let customCommand = $state("")
  const agent = $derived(props.hello?.agent ?? null)
  onMount(() => {
    customCommand = props.config.command
  })
</script>

{#if props.slash}
  <div id="agent-commands" class="pop" role="listbox" aria-label="Commands">
    {#each props.slashMatches as c, i (c.name)}
      <button
        id={`agent-command-${i}`}
        type="button"
        tabindex="-1"
        role="option"
        aria-selected={i === props.slashIndex}
        class={`pop-row${i === props.slashIndex ? " is-active" : ""}`}
        onclick={() => props.onSlash(c)}
      >
        <span class="pop-name">/{c.name}{#if c.args}<span class="dim"> {c.args}</span>{/if}</span>
        <span class="dim">{c.harness ? `${props.agentName}: ` : ""}{c.desc}</span>
      </button>
    {/each}
  </div>
{:else if props.at}
  <div id="agent-frames" class="pop" role="listbox" aria-label="Frames">
    {#each props.atMatches as a, i (a.id)}
      <button
        id={`agent-frame-${i}`}
        type="button"
        tabindex="-1"
        role="option"
        aria-selected={i === props.atIndex}
        class={`pop-row${i === props.atIndex ? " is-active" : ""}`}
        onclick={() => props.onAt(a.id)}
      >
        <span class="pop-name"><DitherIcon name="Layout" size={11} strokeWidth={1.5} />{a.name}</span>
      </button>
    {/each}
    {#if !props.atMatches.length}
      <p class="note">No frame left to add</p>
    {/if}
  </div>
{:else if props.pops.model && props.harness.model}
  {@const m = props.harness.model}
  <div id="agent-model-picker" class="pop" role="group" aria-label="Model">
    {#each m.options as o (o.id)}
      <button type="button" class="pop-row" aria-pressed={o.id === m.current} onclick={() => props.onModel(o.id)}>
        <span class="pop-name"
          >{o.name}{#if o.id === m.current}<DitherIcon name="Check" size={11} strokeWidth={1.5} />{/if}</span
        >
        {#if o.description}
          <span class="dim">{o.description}</span>
        {/if}
      </button>
    {/each}
  </div>
{:else if props.pops.harness}
  <div id="agent-harness-picker" class="pop" role="group" aria-label="Harness">
    {#if props.hello}
      {#each props.hello.harnesses ?? [] as h (h.id)}
        <button
          type="button"
          class="pop-row"
          aria-pressed={agent?.id === h.id}
          title={h.command}
          onclick={() => props.onStart(h.id)}
        >
          <span class="pop-name"
            >{#if isMark(h.id)}<ToolMark id={h.id} size={12} />{/if}{h.name}{#if agent?.id === h.id}<DitherIcon
                name="Check"
                size={11}
                strokeWidth={1.5}
              />{/if}</span
          >
          <span class="dim">{h.installed ? (h.note ?? "on this path") : "not on the path"}</span>
        </button>
      {/each}
      <div class="pop-foot">
        <form
          class="custom"
          onsubmit={(e) => {
            e.preventDefault()
            if (customCommand.trim()) props.onStart({ command: customCommand.trim() })
          }}
        >
          <input
            bind:value={customCommand}
            type="text"
            name="agent-command"
            class="input"
            placeholder="any ACP command, e.g. omp --mode acp"
            autocomplete="off"
            spellcheck={false}
            aria-label="Custom harness command"
          />
          <button type="submit" class="key" disabled={!customCommand.trim()}>
            <span class="row-label">Start</span>
          </button>
        </form>
        {#if agent}
          <button type="button" class="pop-row text-destructive" onclick={() => props.onStopHarness()}>
            <span class="pop-name">Stop {agent.name}</span>
          </button>
        {/if}
      </div>
    {:else}
      <p class="note">
        {props.connecting ? "Connecting the bridge…" : "No bridge yet: the chat shows the line that starts it."} Then pick
        Claude Code, Codex, Gemini CLI, oh-my-pi, Goose, OpenCode, or any ACP command here.
      </p>
    {/if}
  </div>
{:else if props.pops.settings}
  <div class="pop menu" role="group" aria-label="Settings">
    <div class="fields">
      <label class="field">
        <span>bridge</span>
        <input
          value={props.config.bridgeUrl}
          oninput={(e) => (props.config.bridgeUrl = e.currentTarget.value.trim())}
          onchange={(e) => (e.currentTarget.value = e.currentTarget.value.trim())}
          name="agent-bridge-url"
          type="text"
          class="input"
          placeholder="ws://127.0.0.1:8790"
          autocomplete="off"
          spellcheck={false}
        />
      </label>
      <!-- The harness's own settings, asked of it; nothing kept here. -->
      {#each props.harness.settings as o (o.configId)}
        <label class="field">
          <span>{o.name.toLowerCase()}</span>
          <select
            class="input"
            name={`agent-setting-${o.configId}`}
            value={o.current}
            onchange={(e) => props.onSetting(o, e.currentTarget.value)}
          >
            {#each o.options as v (v.id)}
              <option value={v.id} title={v.description}>{v.name}</option>
            {/each}
          </select>
        </label>
      {/each}
    </div>
    <p class="note">
      {tokensOf(props.usage.input)} in, {tokensOf(props.usage.output)} out{#if props.lastTurnMs}, last turn {msOf(
          props.lastTurnMs,
        )}{/if}{#if props.hello}, in {props.hello.cwd}{/if}
    </p>
    <p class="note">
      The harness runs on your machine behind the bridge; the Studio only sends prompts and answers its tool calls. No
      key lives here; the harness's settings above are its own, asked of it.
    </p>
  </div>
{/if}
