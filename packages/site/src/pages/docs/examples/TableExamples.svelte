<script module lang="ts">
  import DemoCard from "../DemoCard.svelte"
  import DocSection from "../DocSection.svelte"
  import TableMembersExample from "./examples/table-members.svelte"
  import tableMembersCode from "./examples/table-members.svelte?raw"
</script>

<DocSection id="table-members"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >The whole table contract in one block: filter, sortable columns with aria-sort, page-scoped select-all, a bulk
    remove that really removes, presence dots, and dithered pagination. Filter and sort compose; the range label tells
    the truth.</p
  ><DemoCard code={tableMembersCode}><TableMembersExample /></DemoCard></DocSection
>
