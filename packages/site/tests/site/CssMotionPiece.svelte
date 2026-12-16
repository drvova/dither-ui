<!-- One piece of the page `css-motion.spec.ts` opens: the kit's CSS-driven
  components, each mounted alone, so the spec can direct a moment and read
  what CSS shows at it. -->
<script lang="ts">
  import {
    Bar,
    BarChart,
    DitherCountUp,
    DitherDecryptedText,
    DitherRotatingText,
    DitherSequence,
    DitherTextType,
    DitherTrueFocus,
  } from "@dither-ui/kit"

  let { name }: { name: string } = $props()
</script>

{#snippet bars()}<BarChart
    data={[
      { m: "a", v: 3 },
      { m: "b", v: 5 },
      { m: "c", v: 4 },
    ]}
    config={{ v: { color: "blue" } }}
    animationDuration={1000}
    animationDelay={0}
    easing="linear"
    stagger={0}><Bar dataKey="v" /></BarChart
  >{/snippet}

{#if name === "focus"}<DitherTrueFocus text="one two three" interval={1000} blur={4} />
{:else if name === "rotate"}<DitherRotatingText texts={["one", "two", "three"]} interval={1000} />
{:else if name === "type"}<DitherTextType
    texts={["Hello", "World"]}
    typingSpeed={100}
    deletingSpeed={100}
    pause={200}
  />
{:else if name === "count"}<DitherCountUp from={0} to={100} duration={1000} />
{:else if name === "sequence"}<DitherSequence stagger={0.3} duration={0.5}
    ><div class="cell"></div><div class="cell"></div><div class="cell"></div></DitherSequence
  >
{:else if name === "decrypt"}<DitherDecryptedText text="KIT" speed={3} />
{:else if name === "arrival"}<!-- a hop on the travel role and the bump of its receiver as it lands --><div
    class="cell hop"
    style="--dk-to: 100px 0px; animation: dk-travel var(--duration-travel) var(--ease-travel) both"
  ></div><div
    class="cell receiver"
    style="animation: dk-bump var(--duration-bump) var(--ease-bump) var(--duration-travel)"
  ></div>
{:else if name === "bars"}<!-- a bar chart's entrance, linear and unstaggered: every bar grown to the moment's share --><div
    style="width: 300px; height: 200px"
  >
    {@render bars()}
  </div>
{:else if name === "bars-below"}<!-- the same chart a screen below the fold: its entrance waits to be seen --><div
    style="height: 300vh"
  ></div><div id="below" style="width: 300px; height: 200px">{@render bars()}</div>
{/if}
