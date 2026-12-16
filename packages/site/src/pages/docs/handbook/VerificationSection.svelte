<!--
  Verification, written as a lab report: each claim of the kit, how it is
     measured and against what, and the reading the reader's own browser
     takes, linked to the spec that holds the claim in CI. The checks run when
     the section comes into view (at once without IntersectionObserver) and
     again on demand, one per task so a cold first run never holds a frame;
     the results copy as a Markdown table for an issue.
-->
<script module lang="ts">
  import { copyText, DitherIcon } from "@dither-ui/kit"
  import { CHECKS, type Check, engineOf, type Reading } from "@/pages/docs/handbook/lab"
  import { REPO_URL } from "@/pages/docs/seo"
  import DocSection from "../DocSection.svelte"
  import { play } from "@/shared/lib/sound"

  // A run: its conditions and the readings taken so far (all of them once it is done).
  type Report = { conditions: string; readings: ReadonlyMap<string, Reading> }

  // The copy key in each state: its glyph, its label, what a screen reader hears.
  const COPY_KEY = {
    idle: { icon: "Copy", label: "Copy the results", said: "" },
    copied: { icon: "Check", label: "Copied", said: "Results copied" },
    failed: { icon: "Close", label: "Copy failed", said: "The results could not be copied" },
  } as const

  function measure(check: Check): Reading {
    try {
      return check.run()
    } catch (error) {
      return { holds: false, figure: error instanceof Error ? error.message : "it threw" }
    }
  }

  const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
</script>

<script lang="ts">
  import { onMount } from "svelte"
  let root: HTMLElement | undefined
  let report = $state<Report | null>(null)
  let copyState = $state<keyof typeof COPY_KEY>("idle")
  let timer: ReturnType<typeof setTimeout> | undefined
  // The run in progress; a newer run, or leaving the page, stops an older one.
  let current = 0
  async function run() {
    const mine = ++current
    const when = new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "medium" })
    const conditions = `${engineOf(navigator.userAgent)} on ${when}`
    const readings = new Map<string, Reading>()
    report = { conditions, readings: new Map(readings) }
    for (const check of CHECKS) {
      await nextTask()
      if (mine !== current) return
      readings.set(check.id, measure(check))
      report = { conditions, readings: new Map(readings) }
    }
  }
  const held = $derived.by(() => {
    const readings = report?.readings
    return CHECKS.filter((check) => readings?.get(check.id)?.holds).length
  })
  const measuring = $derived(!!report && report!.readings.size < CHECKS.length)
  function again() {
    play("tap")
    run()
  }
  async function copy() {
    const taken = report
    if (!taken || measuring) return
    const { conditions, readings } = taken
    const table = CHECKS.map((c) => {
      const r = readings.get(c.id)!
      return `| ${c.claim} | ${c.against} | ${r.figure} | ${r.holds ? "holds" : "fails"} |`
    })
    const text = [
      `dither-ui verification, measured in ${conditions}`,
      "",
      "| Claim | Against | Reading | Result |",
      "| --- | --- | --- | --- |",
      ...table,
    ].join("\n")
    const ok = await copyText(text)
    if (ok) play("copy")
    copyState = ok ? "copied" : "failed"
    clearTimeout(timer)
    timer = setTimeout(() => (copyState = "idle"), 1500)
  }
  onMount(() => {
    let io: IntersectionObserver | null = null
    if (typeof IntersectionObserver === "undefined") void run()
    else {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return
          io?.disconnect()
          io = null
          run()
        },
        { rootMargin: "200px" },
      )
      if (root) io.observe(root)
    }
    return () => {
      current++
      io?.disconnect()
      clearTimeout(timer)
    }
  })
</script>

<DocSection id="verification"
  >{#snippet head(heading)}<div
      bind:this={root}
      class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"
    >
      {@render heading()}
      <div class="flex gap-2">
        <button
          type="button"
          class="-m-2 inline-flex items-center gap-1.5 p-2 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          onclick={again}
        >
          <DitherIcon name="Refresh" size={12} strokeWidth={1.5} />Measure again
        </button>
        <button
          type="button"
          class="-m-2 inline-flex items-center gap-1.5 p-2 text-[11px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          disabled={!report || measuring}
          onclick={copy}
        >
          <DitherIcon name={COPY_KEY[copyState].icon} size={12} strokeWidth={1.5} />
          {COPY_KEY[copyState].label}
        </button>
        <span class="sr-only" aria-live="polite">{COPY_KEY[copyState].said}</span>
      </div>
    </div>{/snippet}<p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >The kit's claims, measured with its own engine in the browser reading this page: what each one claims, how it is
    measured and against what, then the reading. CI takes the same readings on every push, and each claim links the test
    that holds it.</p
  ><p class="mt-4 font-mono text-[12px] tabular-nums text-foreground" aria-live="polite"
    >{#if measuring}Measuring in {report!.conditions}.{:else if report}Measured in {report!.conditions}: {held} of {CHECKS.length}
      claims hold.{:else}Measured in your browser when this section comes into view.{/if}</p
  ><dl class="mt-4 border-b border-border/60"
    ><!-- Each check beside its reading, none until the first run. -->{#each CHECKS as c}{@const reading = report?.readings.get(c.id) ?? null}<div
        class="grid gap-x-6 gap-y-1 border-t border-border/60 py-3.5 sm:grid-cols-[minmax(0,1fr)_15rem]"
      >
        <dt class="text-[13px] text-foreground">{c.claim}</dt>
        <dd class="text-[13px] leading-relaxed text-muted-foreground sm:col-start-1 sm:row-start-2"
          >{c.method}
          <a
            href={`${REPO_URL}/blob/master/${c.test}`}
            target="_blank"
            rel="noreferrer"
            class="whitespace-nowrap text-foreground underline decoration-border underline-offset-4 hover:decoration-current"
            >Its test<span class="sr-only">: {c.claim} (opens in a new tab)</span></a
          ></dd
        >
        <dd
          class="flex items-baseline gap-1.5 font-mono text-[12px] tabular-nums max-sm:mt-1 sm:col-start-2 sm:row-start-1 sm:justify-end"
        >
          {#if reading}{@const taken = reading}<DitherIcon
              name={taken.holds ? "Check" : "Close"}
              size={12}
              strokeWidth={1.75}
              class={`shrink-0 self-center ${taken.holds ? "text-foreground" : "text-[var(--swatch-orange)]"}`}
            /><span class={taken.holds ? "text-foreground" : "text-[var(--swatch-orange)]"}
              >{taken.figure}<span class="sr-only"
                >, {#if taken.holds}{"holds"}{:else}{"fails"}{/if}</span
              ></span
            >{:else}<span class="text-muted-foreground"
              >{#if report}{"measuring"}{:else}{"not yet measured"}{/if}</span
            >{/if}
        </dd>
        <dd class="font-mono text-[12px] text-muted-foreground sm:col-start-2 sm:row-start-2 sm:text-right"
          >against {c.against}</dd
        >
      </div>{/each}</dl
  ></DocSection
>
