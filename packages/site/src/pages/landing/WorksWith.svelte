<!-- Plays well with others: what the kit meets on the reader's side, three
  lists at reading size under the section's head. Their styling (each tool
  under its own mark), their agent (the bridge's harnesses, and any command
  besides) and their files (every model format the kit reads, named in the
  kit's order). -->
<script lang="ts">
  import { routePath } from "@/shared/lib/routes"
  import ToolMark from "@/shared/ui/ToolMark.svelte"
  import { HARNESSES, MODEL_NAMES, WORKS } from "./facts"
  import RiseWords from "./RiseWords.svelte"
  import "./WorksWith.css"
</script>

<section id="works" aria-labelledby="works-h" class="works-with-scope sec crt"
  ><div class="sec-head rise"
    ><h2 id="works-h" class="section-title"><RiseWords text="Plays well with others." /></h2><div class="sec-side"
      ><p data-rise class="sec-lede">
        <span class="lede-key">Bring the stack you already have.</span> The kit speaks your styling, the bridge wakes
        the agent you are already signed in to, and the 3D surfaces read whatever model is lying around in your downloads.
      </p><a data-rise href={routePath("/docs/styling")} class="more-link crt-label" style:--rise-n={1}
        >See the styling switch</a
      ></div
    ></div
  ><div class="works crt-glass rise"
    ><div data-rise
      ><h3 id="works-styling" class="works-h crt-label">Your styling</h3><ul aria-labelledby="works-styling"
        >{#each WORKS as t (t.id)}<li><ToolMark id={t.id} size={18} />{t.name}</li>{/each}</ul
      ><p class="works-more">and any app on its compiled stylesheet: UnoCSS, plain CSS or CSS-in-JS</p></div
    ><div data-rise style:--rise-n={1}
      ><h3 id="works-agent" class="works-h crt-label">Your agent</h3><ul aria-labelledby="works-agent"
        >{#each HARNESSES as h (h.id)}<li><ToolMark id={h.id} size={18} />{h.name}</li>{/each}</ul
      ><p class="works-more">or any command you hand the bridge</p></div
    ><div data-rise style:--rise-n={2}
      ><h3 id="works-files" class="works-h crt-label">Your models</h3><ul aria-labelledby="works-files" class="files"
        >{#each Object.values(MODEL_NAMES) as name (name)}<li>{name}</li>{/each}</ul
      ><p class="works-more">and GLSL, pasted straight from Shadertoy</p></div
    ></div
  ></section
>
