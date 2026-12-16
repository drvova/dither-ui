<!-- The command box: its top row the step picker (the site's segmented
  aria-pressed toggles, each under its mark: the kit's folder glyph, then
  npm, pnpm and Bun's own) and the copy key, the command under them (the
  ember prompt, one line). A copy is one gesture in CSS: the command shows
  selected while the key rolls to "Copied" under a check; both let go
  together when the copy settles. The announcement is DitherClipboard's
  own live region. -->
<script lang="ts" module>
  import { RUNTIME_DEPS } from "./facts"

  const STEPS = [
    { id: "folder", label: "folder", cmd: "npx degit drvova/dither-ui/packages/dither-kit/src src/dither-kit" },
    { id: "npm", label: "npm", cmd: `npm i ${RUNTIME_DEPS.join(" ")}` },
    { id: "pnpm", label: "pnpm", cmd: `pnpm add ${RUNTIME_DEPS.join(" ")}` },
    { id: "bun", label: "bun", cmd: `bun add ${RUNTIME_DEPS.join(" ")}` },
  ] as const
</script>

<script lang="ts">
  import { DitherClipboard, DitherIcon } from "@dither-ui/kit"
  import ToolMark from "@/shared/ui/ToolMark.svelte"
  import { commandPieces } from "./command"
  import "./InstallBlock.css"

  let active = $state(0)
  const step = $derived(STEPS[active])
</script>

<div class="install-block-scope box crt-glass"
  ><div class="box-top"
    ><div role="group" aria-label="Install steps" class="seg"
      >{#each STEPS as s, i (s.id)}<button
          type="button"
          aria-pressed={active === i ? "true" : "false"}
          onclick={() => (active = i)}
          >{#if s.id === "folder"}<DitherIcon name="Folder" size={12} strokeWidth={1.5} />{:else}<ToolMark
              id={s.id}
              size={12}
            />{/if}{s.label}</button
        >{/each}</div
    ><DitherClipboard value={step.cmd}
      >{#snippet children(scope)}<button
          type="button"
          class="copy"
          data-copied={scope.copied ? "true" : "false"}
          aria-label={scope.copied ? "Copied" : "Copy command"}
          ><span class="swap" aria-hidden="true"
            ><DitherIcon name="Copy" size={13} strokeWidth={1.5} class="swap-a" /><DitherIcon
              name="Check"
              size={13}
              strokeWidth={1.5}
              class="swap-b"
            /></span
          ><span class="roll" aria-hidden="true"><span><span>Copy</span><span>Copied</span></span></span></button
        >{/snippet}</DitherClipboard
    ></div
  ><div class="frame"
    ><code class="cmd"
      ><span class="prompt" aria-hidden="true">$</span><!-- A new step is a new element, so the command types
        in again. -->{#key step}<span class="typed"
          >{#each commandPieces(step.cmd) as w, i (i)}{i ? " " : ""}{#each w as p, j (j)}{#if j}<wbr />{/if}<span
                class="word">{p}</span
              >{/each}{/each}</span
        >{/key}<span class="caret" aria-hidden="true">▌</span></code
    ></div
  ></div
>
