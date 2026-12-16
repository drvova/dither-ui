<script lang="ts">
  import { DitherAvatar, DitherBadge, DitherTabs } from "@dither-kit"

  type Notice = {
    id: number
    actor: string
    color: "green" | "purple" | "blue" | "orange"
    action: string
    target: string
    time: string
    day: "Today" | "Earlier"
    read: boolean
  }
  const NOTICES: Notice[] = [
    {
      id: 1,
      actor: "Rei Toma",
      color: "purple",
      action: "commented on",
      target: "Palette v3",
      time: "12m",
      day: "Today",
      read: false,
    },
    {
      id: 2,
      actor: "Kai Raster",
      color: "green",
      action: "assigned you",
      target: "Export bug #214",
      time: "1h",
      day: "Today",
      read: false,
    },
    {
      id: 3,
      actor: "Nia Grid",
      color: "blue",
      action: "approved",
      target: "Q3 budget",
      time: "3h",
      day: "Today",
      read: true,
    },
    {
      id: 4,
      actor: "Ivy Pixel",
      color: "orange",
      action: "mentioned you in",
      target: "Launch notes",
      time: "1d",
      day: "Earlier",
      read: false,
    },
    {
      id: 5,
      actor: "Sol Bayer",
      color: "green",
      action: "merged",
      target: "dither-kit #98",
      time: "2d",
      day: "Earlier",
      read: true,
    },
    {
      id: 6,
      actor: "Juno Bit",
      color: "blue",
      action: "invited you to",
      target: "Print run review",
      time: "3d",
      day: "Earlier",
      read: true,
    },
  ]
  const notices = $state<Notice[]>(NOTICES.map((n) => ({ ...n })))
  let tab = $state("All")
  const unreadCount = $derived(notices.filter((n) => !n.read).length)
  const shown = $derived(tab === "Unread" ? notices.filter((n) => !n.read) : notices)
  const days = $derived((["Today", "Earlier"] as const).filter((d) => shown.some((n) => n.day === d)))
  const byDay = (d: Notice["day"]) => shown.filter((n) => n.day === d)
  function markAll() {
    notices.forEach((n) => (n.read = true))
  }
</script>

<div class="mx-auto w-full max-w-80 rounded-lg border border-border/60 bg-background/40"
  ><div class="flex items-center justify-between border-b border-border/60 p-3">
    <span class="flex items-center gap-2 text-[12px] text-foreground">
      Notifications {#if unreadCount}<DitherBadge class="text-[9px]" color="green">{unreadCount}</DitherBadge>{/if}
    </span>
    <button
      class="text-[10px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
      type="button"
      disabled={!unreadCount}
      onclick={markAll}>Mark all read</button
    >
  </div><div class="px-3 pt-2.5"
    ><DitherTabs
      class="text-[11px]"
      modelValue={tab}
      onUpdateModelValue={(v) => (tab = v)}
      tabs={["All", "Unread"]}
      variant="segmented"
    /></div
  ><div class="max-h-72 overflow-y-auto p-1.5"
    >{#each days as day}<section class="mt-1.5 first:mt-0"
        ><h3 class="px-2 pb-1 text-[11px] text-muted-foreground">{day}</h3>{#each byDay(day) as n}<button
            class={`flex w-full items-start gap-2.5 rounded-md p-2 text-left transition-colors hover:bg-card/60 ${n.read ? "" : "bg-card/40"}`}
            type="button"
            onclick={() => (n.read = true)}
            ><DitherAvatar class="mt-0.5 shrink-0" name={n.actor} size={24} color={n.color} /><span
              class="min-w-0 flex-1 text-[11px] leading-relaxed text-muted-foreground"
              ><span class="text-foreground">{n.actor}</span>
              {n.action} <span class="text-foreground">{n.target}</span><time
                class="ml-1 text-[9px] text-muted-foreground tabular-nums">{n.time}</time
              ></span
            >{#if !n.read}<span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true"
              ></span>{/if}{#if !n.read}<span class="sr-only">unread</span>{/if}</button
          >{/each}</section
      >{/each}{#if !shown.length}<p class="px-2 py-8 text-center text-[11px] text-muted-foreground">All caught up.</p
      >{/if}</div
  ><div class="border-t border-border/60 p-2"
    ><button
      class="w-full rounded-md py-1.5 text-[10px] text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
      type="button">View archive</button
    ></div
  ></div
>
