<script module lang="ts">
  import { DitherOtpField } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherOtpField,
    title: "OTP field",
    studio: { group: "inputs", frame: { w: 320, h: 90 }, controls: { length: { min: 3, max: 8 } } },
  })
</script>

<script lang="ts">
  import { cssColor } from "@dither-kit"

  let otp = $state("")
  let complete = $state(false)
</script>

<div class="mx-auto grid max-w-sm justify-items-center gap-3">
  <DitherOtpField
    modelValue={otp}
    onUpdateModelValue={(v) => (otp = v)}
    length={6}
    onComplete={() => (complete = true)}
  />
  {#if complete}<p class="text-[11px]" style:color={cssColor("green")}>complete!</p>{/if}
</div>
