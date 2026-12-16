<script lang="ts">
  // The composer: the menus over it (`ComposerMenus.svelte`: the commands,
  // the frames, the model, the harness, the settings), the trays the panel
  // hands it, the strip of an edit under way, the card (the frames and
  // attachments in hand, a line about the field, the field, its keys) and
  // the row under it that says where it runs. It holds the field and its
  // keys; the message, the session and what sending does are the panel's.
  import { onMount } from "svelte"
  import { DitherIcon } from "@dither-ui/kit"
  import { editor } from "@/entities/editor/model/store.svelte"
  import { watching } from "@/entities/editor/model/watch.svelte"
  import { handoff, togglePicked } from "@/features/agent/handoff.svelte"
  import { modelName } from "@/features/agent/acp"
  import { modKey } from "@/shared/lib/keys"
  import { foldsPaste, intake, pastedText } from "../model/compose"
  import {
    answerKey,
    atMatchesOf,
    atQueryOf,
    completion,
    folderOf,
    listboxOf,
    recall,
    slashMatchesOf,
    slashOpenOf,
    stepped,
    withoutAt,
  } from "../model/composer"
  import { hintOf, type Slash } from "../model/slash"
  import type { ComposerProps } from "../props"
  import Attached from "./Attached.svelte"
  import ComposerMenus from "./ComposerMenus.svelte"
  import ContextMeter from "./ContextMeter.svelte"

  let props: ComposerProps = $props()

  /** After this turn's writes have landed. */
  const nextTick = (then: () => void) => queueMicrotask(then)
  /* The field grows with what is typed, up to a cap, then scrolls. */
  const FIELD_MAX = 176

  const draft = $derived(props.draft)
  let box = $state<HTMLTextAreaElement>()

  function fit() {
    const el = box
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, FIELD_MAX)}px`
  }
  watching(
    () => draft.text(),
    () => nextTick(fit),
  )

  /* Up walks back through what was sent (read off the thread, so it
   * survives a reload), only from an empty field; editing a recalled
   * message makes it a draft again; Down past the newest empties the field. */
  let cursor = -1
  watching(
    () => draft.text(),
    (text) => {
      if (cursor !== -1 && text !== props.sent[cursor]) cursor = -1
    },
  )

  /** iPad Safari ends a composition and then delivers its Enter as a key of
   * its own: an Enter this soon after a composition ended is the
   * composition's. */
  let composedAt = 0
  /** When a key was last typed in the field: a digit answers a prompt only
   * once you paused (`answerKey`). */
  let typedAt = 0
  /** The field's words come in once a composition has ended, never while
   * it runs. */
  const onCompositionEnd = (e: CompositionEvent) => {
    composedAt = Date.now()
    draft.setText((e.currentTarget as HTMLTextAreaElement).value)
  }
  const onInput = (e: Event & { currentTarget: HTMLTextAreaElement }) => {
    if (!(e as unknown as InputEvent).isComposing) draft.setText(e.currentTarget.value)
  }

  /** Esc puts the command menu away until the field changes. */
  let slashDismissed = $state(false)
  watching(
    () => draft.text(),
    () => (slashDismissed = false),
  )
  const slashOpen = $derived(slashOpenOf(draft.text(), slashDismissed))
  const slashMatches = $derived(slashMatchesOf(draft.text(), props.commands))
  let slashIndex = $state(0)
  watching(
    () => slashMatches,
    () => (slashIndex = 0),
  )
  /** A command picked and waiting for what it takes: what that is, in words. */
  const slashHint = $derived(hintOf(draft.text(), props.commands))

  /* The @ picker: typed at a word's start, or opened from the card's @ key. */
  const atQuery = $derived(atQueryOf(draft.text()))
  let atForced = $state(false)
  const atOpen = $derived(atForced || atQuery !== null)
  const atMatches = $derived(atMatchesOf(atQuery, editor.artboards, props.context))
  let atIndex = $state(0)
  watching(
    () => atMatches,
    () => (atIndex = 0),
  )
  function pickAt(id: string) {
    if (!handoff.picked.includes(id)) togglePicked(id)
    if (atQuery !== null) draft.setText(withoutAt(draft.text()))
    atForced = false
    box?.focus()
  }
  function pickSlash(c: Slash) {
    draft.setText(completion(c))
    box?.focus()
  }

  /* A menu over the composer (commands, frames, the harness, the model, the
     bridge) is as tall as the room above the composer: measured whenever
     one opens and when the panel resizes, so it never runs past the
     thread's top (the composer stands mid-panel in an empty chat). */
  let composerEl = $state<HTMLDivElement>()
  let room = $state("16rem")
  function measureRoom() {
    const top = props.roomTop()
    const at = composerEl?.getBoundingClientRect().top
    if (top === undefined || at === undefined) return
    room = `${Math.max(96, Math.floor(at - top - 10))}px`
  }
  watching(
    () => [slashOpen, atOpen, props.pops.harness, props.pops.settings, props.pops.model].join(),
    () => nextTick(measureRoom),
  )

  /** The open listbox and its highlighted option, which the field announces
   * (`aria-activedescendant`) and keeps in view while the arrows move it. */
  const listbox = $derived(
    listboxOf({
      slash: slashOpen && slashMatches.length ? slashIndex : null,
      at: atOpen && atMatches.length ? atIndex : null,
    }),
  )
  watching(
    () => listbox?.active,
    (id) => id && nextTick(() => document.getElementById(id)?.scrollIntoView?.({ block: "nearest" })),
  )

  /* What comes in by paste or drop. A long text folds into a chip (the
   * field stays a field); Cmd/Ctrl+Shift+V pastes it as typed text. Files:
   * pictures and text files; anything else says why not. */
  let rawPasteUntil = 0
  async function takeFiles(files: File[]) {
    for (const f of files) {
      const got = await intake(f, draft.attachments())
      if (typeof got === "string") draft.setNotice(got)
      else draft.setAttachments([...draft.attachments(), got])
    }
  }
  function onPaste(e: ClipboardEvent) {
    const files = [...(e.clipboardData?.files ?? [])]
    if (files.length) {
      e.preventDefault()
      void takeFiles(files)
      return
    }
    const text = e.clipboardData?.getData("text/plain") ?? ""
    if (Date.now() < rawPasteUntil || !foldsPaste(text)) return
    e.preventDefault()
    draft.setAttachments([...draft.attachments(), pastedText(text, draft.attachments())])
  }
  let dropping = $state(false)
  function onDrop(e: DragEvent) {
    dropping = false
    const files = [...(e.dataTransfer?.files ?? [])]
    if (!files.length) return
    e.preventDefault()
    void takeFiles(files)
    props.refocus()
  }
  const unattach = (id: string) => draft.setAttachments(draft.attachments().filter((a) => a.id !== id))
  /** A folded text back into the field, as typed text. */
  function unfold(id: string) {
    const a = draft.attachments().find((x) => x.id === id)
    if (a?.kind !== "text") return
    unattach(id)
    draft.setText(draft.text() ? `${draft.text()}\n${a.text}` : a.text)
    props.refocus()
  }

  function onKey(e: KeyboardEvent) {
    // A key that ends an IME composition (Japanese, Chinese, Korean) is the
    // composition's, never a send.
    if (e.isComposing || e.keyCode === 229) return
    if (e.key === "Enter" && (e.repeat || Date.now() - composedAt < 500)) return
    const typedBefore = typedAt
    typedAt = Date.now()
    // An open permission prompt takes 1 to 9 from an empty field, unless it
    // came up under your typing: then only once you have paused (so a digit
    // meant for the message never answers it).
    const asking = props.asking
    const option =
      asking &&
      answerKey(
        asking.options,
        { key: e.key, meta: e.metaKey || e.ctrlKey || e.altKey, empty: !draft.text() },
        { asked: props.askedAt(), typedBefore, typed: typedAt },
      )
    if (asking && option) {
      e.preventDefault()
      props.onAnswer(asking, option.id)
      return
    }
    if (atOpen && atMatches.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        atIndex = stepped(atIndex, atMatches.length, e.key === "ArrowDown")
        return
      }
      if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey)) {
        e.preventDefault()
        pickAt(atMatches[atIndex].id)
        return
      }
    }
    if (atForced && e.key === "Escape") {
      atForced = false
      return
    }
    if (slashOpen && slashMatches.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        slashIndex = stepped(slashIndex, slashMatches.length, e.key === "ArrowDown")
        return
      }
      if (e.key === "Escape") {
        slashDismissed = true
        return
      }
      if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey && `/${slashMatches[slashIndex].name}` !== draft.text())) {
        e.preventDefault()
        draft.setText(completion(slashMatches[slashIndex]))
        return
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === "v" || e.key === "V" || e.code === "KeyV")) {
      rawPasteUntil = Date.now() + 1000
      return
    }
    if (e.key === "Enter" && !e.shiftKey && !props.touch) {
      e.preventDefault()
      // An empty field on a paused queue: Enter goes on with it.
      if (!draft.text().trim() && !draft.attachments().length && props.queue.paused && props.queue.items.length)
        return props.onResume()
      props.onSend(undefined, props.busy && (e.metaKey || e.ctrlKey))
      return
    }
    if (e.key === "ArrowUp" && e.altKey) {
      e.preventDefault()
      props.onUnqueue()
      return
    }
    if (e.key === "Escape") {
      if (handoff.picking) {
        handoff.picking = false
        return
      }
      if (props.pops.harness || props.pops.settings || props.pops.model) {
        props.pops.harness = false
        props.pops.settings = false
        props.pops.model = false
        return
      }
      if (props.stoppable) {
        e.preventDefault()
        props.onStop()
      } else if (props.editing) props.onCancelEdit()
      else box?.blur()
      return
    }
    if (e.ctrlKey && (e.key === "o" || e.key === "O")) {
      e.preventDefault()
      props.onToggleSteps()
      return
    }
    if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !e.shiftKey) {
      const r = recall(cursor, props.sent, draft.text(), e.key)
      if (!r) return
      e.preventDefault()
      cursor = r.cursor
      draft.setText(r.text)
    }
  }

  const agent = $derived(props.hello?.agent ?? null)
  function togglePicker() {
    props.pops.harness = !props.pops.harness
    props.pops.settings = false
    props.pops.model = false
    if (props.pops.harness && !props.bridgeOpen) props.onConnect()
  }
  const modes = $derived(props.harness.modes)
  const mode = $derived(props.harness.mode)
  const modeNow = $derived(modes.find((m) => m.id === mode))
  const filled = $derived(!!draft.text().trim() || draft.attachments().length > 0)

  onMount(() => {
    props.ref?.({ focus: () => box?.focus(), blur: () => box?.blur() })
    window.addEventListener("resize", measureRoom)
    fit()
    return () => window.removeEventListener("resize", measureRoom)
  })
</script>

<div bind:this={composerEl} class="composer" style:--room={room}>
  <ComposerMenus
    config={props.config}
    pops={props.pops}
    agentName={props.agentName}
    hello={props.hello}
    connecting={props.connecting}
    harness={props.harness}
    usage={props.usage}
    lastTurnMs={props.lastTurnMs}
    onStart={props.onStart}
    onStopHarness={props.onStopHarness}
    onModel={props.onModel}
    onSetting={props.onSetting}
    slash={!!(slashOpen && slashMatches.length)}
    {slashMatches}
    {slashIndex}
    onSlash={pickSlash}
    at={atOpen}
    {atMatches}
    {atIndex}
    onAt={pickAt}
  />

  {@render props.trays()}

  {#if props.editing}
    {@const ed = props.editing}
    <div class="editing" role="status">
      <p class="editing-line">
        <DitherIcon name="Edit" size={12} strokeWidth={1.5} />
        <span class="row-label is-wrap"
          >Editing an earlier message. Sending goes back there: the messages after it leave the thread.</span
        >
      </p>
      <div class="editing-keys">
        {#if ed.restorable}
          <label class="editing-choice">
            <input
              checked={ed.restore}
              onchange={(e) => props.onEditing({ ...ed, restore: e.currentTarget.checked })}
              type="checkbox"
              name="edit-restore"
            />
            <span class="row-label">Canvas back to before it</span>
          </label>
        {/if}
        <button type="button" class="editing-cancel" onclick={() => props.onCancelEdit()}>
          <span class="row-label">Cancel</span>
          <kbd class="row-label">esc</kbd>
        </button>
      </div>
    </div>
  {/if}
  <div
    class={`card${dropping ? " is-dropping" : ""}`}
    role="group"
    ondragover={(e) => {
      e.preventDefault()
      dropping = true
    }}
    ondragleave={(e) => e.target === e.currentTarget && (dropping = false)}
    ondrop={onDrop}
  >
    {#if props.context.length || draft.attachments().length}
      <div class="chips">
        {#each props.context as c (c.id)}
          <span class="ctx first-line">
            <DitherIcon name="Layout" size={11} strokeWidth={1.5} />
            <span class="row-label is-wrap">{c.name}</span>
            <button
              type="button"
              class="ctx-x"
              aria-label={`Leave ${c.name} out`}
              onclick={() => props.onDropContext(c.id)}
            >
              <DitherIcon name="Close" size={10} strokeWidth={1.5} />
            </button>
          </span>
        {/each}
        <Attached attachments={draft.attachments()} onRemove={unattach} onUnfold={unfold} />
      </div>
    {/if}
    {#if draft.notice()}
      <p class="notice" role="status">{draft.notice()}</p>
    {:else if slashHint}
      <p class="slash-hint">{slashHint}</p>
    {/if}
    <!-- the field is a combobox's input: it says when its listbox shows -->
    <!-- svelte-ignore a11y_role_supports_aria_props_implicit -->
    <textarea
      bind:this={box}
      value={draft.text()}
      oninput={onInput}
      name="agent-goal"
      rows="1"
      class="prompt"
      placeholder={props.placeholder}
      enterkeyhint={props.touch ? "enter" : "send"}
      aria-label="Message the agent"
      aria-autocomplete="list"
      aria-expanded={listbox !== null}
      aria-controls={listbox?.id}
      aria-activedescendant={listbox?.active}
      spellcheck={false}
      {@attach (el) => {
        // its own listener, not the page's delegated one: the panel's scope
        // stops a key before the page's would see it
        el.addEventListener("keydown", onKey)
        return () => el.removeEventListener("keydown", onKey)
      }}
      onpaste={onPaste}
      oncompositionend={onCompositionEnd}
    ></textarea>
    <div class="foot">
      <button
        type="button"
        class="foot-key"
        aria-pressed={handoff.picking}
        aria-label="Pick frames on the canvas"
        title="Pick frames on the canvas (esc when done)"
        onclick={() => (handoff.picking = !handoff.picking)}
      >
        <DitherIcon name="Crosshair" size={13} strokeWidth={1.5} />
      </button>
      <button
        type="button"
        class="foot-key"
        aria-label="Add a frame by name"
        title="Add a frame by name (@)"
        aria-pressed={atForced}
        onclick={() => (atForced = !atForced)}
      >
        @
      </button>
      <button
        type="button"
        class="pill"
        aria-expanded={props.pops.harness}
        aria-controls="agent-harness-picker"
        title={props.hello ? `${props.agentName || "Harness"}, bridge ${props.config.bridgeUrl}` : props.config.bridgeUrl}
        onclick={togglePicker}
      >
        <span class="led" data-on={String(!!agent)} aria-hidden="true"></span>
        <span class="row-label">{props.agentName || (props.bridgeOpen ? "Pick a harness" : "Harness")}</span>
        <DitherIcon name="ChevronDown" size={10} strokeWidth={1.5} />
      </button>
      {#if props.harness.model}
        {@const m = props.harness.model}
        <button
          type="button"
          class="pill"
          aria-expanded={props.pops.model}
          aria-controls="agent-model-picker"
          title={`${props.agentName || "The harness"} runs ${modelName(m)}`}
          disabled={m.options.length < 2}
          onclick={() => {
            props.pops.model = !props.pops.model
            props.pops.harness = false
            props.pops.settings = false
          }}
        >
          <span class="row-label">{modelName(m)}</span>
          {#if m.options.length > 1}
            <DitherIcon name="ChevronDown" size={10} strokeWidth={1.5} />
          {/if}
        </button>
      {/if}
      <button
        type="button"
        class={`send ${filled ? "key-chrome" : "is-idle"}`}
        disabled={!filled}
        aria-label={props.busy ? `Queue (enter), or send now (${modKey("enter")})` : "Send (enter)"}
        title={props.busy ? `Queue (enter), or stop and send now (${modKey("enter")})` : "Send (enter)"}
        onmousedown={(e) => e.preventDefault()}
        onclick={(ev) => ev.detail > 1 || props.onSend()}
      >
        <DitherIcon name="ArrowUp" size={13} strokeWidth={2} />
      </button>
    </div>
  </div>

  <div class="status">
    <button
      type="button"
      class="status-key"
      aria-pressed={props.config.auto}
      title={props.config.auto ? "Permission prompts are answered with their allow option" : "Permission prompts wait for you"}
      onclick={() => (props.config.auto = !props.config.auto)}
    >
      <DitherIcon name={props.config.auto ? "Unlock" : "Lock"} size={11} strokeWidth={1.5} />
      <span class="row-label">{props.config.auto ? "Auto" : "Ask"}</span>
    </button>
    {#if modes.length}
      <button
        type="button"
        class="status-key"
        title={modeNow?.description || "Switch mode"}
        onclick={() => props.onMode(modes[(modes.findIndex((m) => m.id === mode) + 1) % modes.length].id)}
      >
        <DitherIcon name="Bot" size={11} strokeWidth={1.5} />
        <span class="row-label">{modeNow?.name || mode}</span>
      </button>
    {/if}
    <button
      type="button"
      class="status-key is-glyph"
      aria-label="Follow the agent"
      title={props.config.follow
        ? "Following the agent: the canvas pans to each frame it changes"
        : "Follow the agent: pan the canvas to each frame it changes"}
      aria-pressed={props.config.follow}
      onclick={() => (props.config.follow = !props.config.follow)}
    >
      <DitherIcon name="Eye" size={12} strokeWidth={1.5} />
    </button>
    {#if props.hello}
      <span class="status-key is-static" title={props.hello.cwd}>
        <DitherIcon name="Folder" size={11} strokeWidth={1.5} />
        <span class="row-label">{folderOf(props.hello.cwd)}</span>
      </span>
    {/if}
    {#if props.harness.context}
      <ContextMeter class="status-meter" use={props.harness.context} />
    {/if}
    <button
      type="button"
      class="status-key is-icon"
      aria-pressed={props.pops.settings}
      aria-label="Settings"
      title="Settings: the bridge and the harness's own"
      onclick={() => {
        props.pops.settings = !props.pops.settings
        props.pops.harness = false
      }}
    >
      <DitherIcon name="Settings" size={12} strokeWidth={1.5} />
    </button>
  </div>
</div>
