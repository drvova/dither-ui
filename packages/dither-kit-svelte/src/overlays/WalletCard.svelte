<!-- Wallet overview card: the account switcher and search morph open from
  their triggers (the search panel lists recent queries), the balance
  cascades in with a change pill and privacy toggle, the address copies with
  feedback, a bell carries an unread pulse, and the four actions report
  through one event. Explicit balance/change props override the active
  account's numbers. -->
<script lang="ts">
  import { untrack } from "svelte"
  import { copyText } from "@dither-ui/kit/engine/copy-text.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { balanceKeys, CHANGE_TINT, shortAddress, WALLET_ACTIONS } from "@dither-ui/kit/engine/wallet.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Presence from "../runtime/Presence.svelte"
  import type { WalletCardProps } from "./props"
  import "@dither-ui/kit/engine/WalletCard.css"

  let {
    accounts,
    modelValue,
    balance,
    change: changeProp,
    currency = "$",
    defaultHidden = false,
    searchPlaceholder = "Search…",
    recent,
    notifications = false,
    color = "green",
    class: className,
    onUpdateModelValue,
    onAction,
    onSearch,
    onSubmit,
    onNotify,
  }: WalletCardProps = $props()

  const account = $derived(accounts.find((a) => a.value === modelValue) ?? accounts[0])
  let root: HTMLDivElement | undefined = $state()
  let switcher: HTMLButtonElement | undefined = $state()
  let searchInput: HTMLInputElement | undefined = $state()
  let switching = $state(false)
  let searching = $state(false)
  let hidden = $state(untrack(() => defaultHidden))
  let copied = $state(false)
  let query = $state("")

  const shownBalance = $derived(balance ?? account?.balance ?? 0)
  const change = $derived(changeProp ?? account?.change ?? 0)
  /** One key a printed place: a place whose figure, account or masking
   * changed is a new element, so it rises in again; the rest stay. Its last
   * character is the figure. */
  const digitKeys = $derived(balanceKeys(account?.value, hidden, currency, shownBalance))
  const changeColor = $derived(cssColor(change < 0 ? "red" : "green"))
  const short = $derived(shortAddress(account?.address ?? ""))

  function onOutside(e: PointerEvent) {
    if (root?.contains(e.target as Node)) return
    switching = false
    searching = false
  }
  function onKey(e: KeyboardEvent) {
    if (e.key !== "Escape") return
    if (switching) switcher?.focus()
    switching = false
    searching = false
  }
  let timer = 0
  let last = [false, false]
  $effect(() => {
    const a = switching
    const b = searching
    if (a === last[0] && b === last[1]) return
    last = [a, b]
    clearTimeout(timer)
    window.removeEventListener("pointerdown", onOutside)
    window.removeEventListener("keydown", onKey)
    if (a || b) {
      // defer so the opening click doesn't immediately close it
      timer = window.setTimeout(() => {
        window.addEventListener("pointerdown", onOutside)
        window.addEventListener("keydown", onKey)
      }, 0)
    }
  })
  $effect(() => () => {
    clearTimeout(timer)
    window.removeEventListener("pointerdown", onOutside)
    window.removeEventListener("keydown", onKey)
  })

  function pick(value: string) {
    onUpdateModelValue?.(value)
    switching = false
    switcher?.focus()
  }
  function openSearch() {
    searching = true
    queueMicrotask(() => searchInput?.focus())
  }
  function type() {
    onSearch?.(query)
  }
  function submitSearch(q?: string) {
    if (q !== undefined) query = q
    onSubmit?.(query)
  }
  async function copy() {
    copied = await copyText(account?.address ?? "")
    if (copied)
      setTimeout(() => {
        copied = false
      }, 1400)
  }
</script>

<div
  bind:this={root}
  class={cn("relative w-80 rounded-xl border border-border/70 bg-card/80 p-4 font-mono select-none", className)}
  ><div class="flex items-center justify-between gap-2"
    ><button
      bind:this={switcher}
      type="button"
      aria-expanded={switching}
      aria-haspopup="listbox"
      class={cn(
        CONTROL_BUTTON,
        "flex min-w-0 items-center gap-2 rounded-md border border-border/60 bg-background/60 px-2.5 py-1.5 text-[12px] text-foreground transition-colors hover:bg-background",
      )}
      onclick={() => {
        switching = !switching
        searching = false
      }}
      ><span
        aria-hidden="true"
        class="size-1.5 shrink-0 rounded-full"
        style="background: {cssColor(account?.color ?? color)}"
      ></span><span class="truncate">{account?.label}</span><span
        aria-hidden="true"
        class={[
          "text-[10px] text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
          switching && "rotate-180",
        ]}>▾</span
      ></button
    ><div class="flex shrink-0 items-center gap-1"
      ><div
        class="flex h-8 items-center overflow-hidden rounded-md border border-border/60 bg-background/60 transition-[width] duration-200 ease-out motion-reduce:transition-none"
        style="width: {searching ? '148px' : '32px'}"
        >{#if !searching}<button
            type="button"
            aria-label="Search wallet"
            class={cn(
              CONTROL_BUTTON,
              "grid size-8 shrink-0 place-items-center text-[13px] text-muted-foreground transition-colors hover:text-foreground",
            )}
            onclick={openSearch}>⌕</button
          >{:else}<span aria-hidden="true" class="pl-2.5 text-[13px] text-muted-foreground">⌕</span><input
            bind:this={searchInput}
            value={query}
            type="text"
            aria-label="Search wallet"
            placeholder={searchPlaceholder}
            class="w-full bg-transparent px-2 text-[12px] text-foreground outline-none placeholder:text-placeholder"
            oninput={(e) => {
              query = e.currentTarget.value
              type()
            }}
            onkeydown={(e) => e.key === "Enter" && submitSearch()}
          />{/if}</div
      ><button
        type="button"
        aria-label="Notifications"
        class={cn(
          CONTROL_BUTTON,
          "relative grid size-8 place-items-center rounded-md border border-border/60 bg-background/60 text-[13px] text-muted-foreground transition-colors hover:text-foreground",
        )}
        onclick={() => onNotify?.()}
        >⍾{#if notifications}<span aria-hidden="true" class="absolute top-1.5 right-1.5 flex size-1.5"
            ><span
              class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:animate-none"
              style="background: {cssColor(color)}"
            ></span><span class="relative inline-flex size-1.5 rounded-full" style="background: {cssColor(color)}"
            ></span></span
          >{/if}</button
      ></div
    ></div
  ><Presence when={switching} name="dk-wc-morph"
    >{#snippet children(attach)}<ul
        {@attach attach}
        role="listbox"
        aria-label="Accounts"
        class="absolute top-12 left-4 z-20 min-w-44 origin-top-left rounded-lg border border-border bg-card p-1 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)]"
        >{#each accounts as a (a)}<li
            ><button
              type="button"
              role="option"
              aria-selected={a.value === account?.value}
              class={cn(
                CONTROL_BUTTON,
                "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] transition-colors hover:bg-background/60",
                a.value === account?.value ? "text-foreground" : "text-muted-foreground",
              )}
              onclick={() => pick(a.value)}
              ><span
                aria-hidden="true"
                class="size-1.5 shrink-0 rounded-full"
                style="background: {cssColor(a.color ?? color)}"
              ></span><span class="min-w-0 flex-1 truncate">{a.label}</span>{#if a.value === account?.value}<span
                  aria-hidden="true">✓</span
                >{/if}</button
            ></li
          >{/each}</ul
      >{/snippet}</Presence
  ><Presence when={Boolean(searching && recent?.length && !query)} name="dk-wc-morph"
    >{#snippet children(attach)}<div
        {@attach attach}
        class="absolute top-12 right-14 z-20 min-w-40 origin-top-right rounded-lg border border-border bg-card p-1 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)]"
        ><div class="px-2.5 pt-1 pb-0.5 text-[9px] tracking-[0.2em] text-muted-foreground uppercase">Recent</div
        >{#each recent ?? [] as r, i (i)}<button
            type="button"
            class={cn(
              CONTROL_BUTTON,
              "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground",
            )}
            onclick={() => submitSearch(r)}
            ><span aria-hidden="true" class="text-[11px]">⌕</span><span class="min-w-0 flex-1 truncate">{r}</span
            ></button
          >{/each}</div
      >{/snippet}</Presence
  ><div class="mt-5 flex flex-col items-center text-center"
    ><div class="flex items-center gap-1.5"
      ><span class="text-[10px] tracking-[0.2em] text-muted-foreground uppercase">Balance</span><button
        type="button"
        aria-pressed={hidden}
        aria-label={hidden ? "Show balance" : "Hide balance"}
        class="text-[11px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground"
        onclick={() => (hidden = !hidden)}>{hidden ? "◒" : "◉"}</button
      ></div
    ><div class="mt-1 flex text-[24px] leading-none text-foreground" aria-live="polite"
      >{#each digitKeys as key, i (key)}<span
          class="dk-wc-digit motion-reduce:animate-none"
          style="animation-delay: {i * 36}ms">{key.slice(-1)}</span
        >{/each}</div
    ><div class="mt-1.5 flex h-6 items-center justify-center"
      >{#if hidden}<span
          class="translate-y-[2px] text-[12px] leading-none tracking-[0.3em] text-muted-foreground"
          aria-hidden="true">*****</span
        >{:else}<span class="relative overflow-hidden rounded-full px-2 py-0.5 text-[10px]" style="color: {changeColor}"
          ><span aria-hidden="true" class="absolute inset-0" style="opacity: {CHANGE_TINT}; background: {changeColor}"
          ></span><span class="relative flex items-center gap-1"
            ><span
              aria-hidden="true"
              class="size-1 animate-pulse rounded-full motion-reduce:animate-none"
              style="background: {changeColor}"
            ></span>{change < 0 ? "▼" : "▲"} {Math.abs(change).toFixed(1)}%</span
          ></span
        >{/if}</div
    ><button
      type="button"
      aria-label={copied ? "Address copied" : "Copy address"}
      class={cn(
        CONTROL_BUTTON,
        "mt-1 flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground",
      )}
      onclick={copy}
      ><span>{short}</span><span aria-hidden="true" style={copied ? `color: ${cssColor(color)}` : undefined}
        >{copied ? "✓" : "⧉"}</span
      ></button
    ></div
  ><div class="mt-4 grid grid-cols-4 gap-2"
    >{#each WALLET_ACTIONS as a (a.name)}<button
        type="button"
        class={cn(
          CONTROL_BUTTON,
          "flex flex-col items-center gap-1 rounded-lg border border-border/60 bg-background/60 py-2 text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
        )}
        onclick={() => onAction?.(a.name)}
        ><span aria-hidden="true" class="text-[14px]" style="color: {cssColor(color)}">{a.glyph}</span><span
          class="text-[10px]">{a.label}</span
        ></button
      >{/each}</div
  ></div
>
