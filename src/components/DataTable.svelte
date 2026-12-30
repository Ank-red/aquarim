<script lang="ts">
  import type { DataTableProps } from "../core/svelteComponentProps.ts";
  import type { DataTableColumn } from "../core/types.ts";

  const {
    columns,
    rows,
    caption,
    hideCaption = false,
    rowKey = "id",
    emptyMessage = "データがありません",
  }: DataTableProps = $props();

  function formatCell(
    col: DataTableColumn,
    row: Record<string, unknown>,
  ): string {
    if (col.format) {
      return col.format(row);
    }
    const raw = row[col.key];
    if (raw === null || raw === undefined) return "";
    return String(raw);
  }

  function getRowKey(row: Record<string, unknown>, index: number): string {
    const candidate = row[rowKey];
    if (typeof candidate === "string" || typeof candidate === "number") {
      return String(candidate);
    }
    return `row-${index}`;
  }
</script>

<div class="aq-table-wrap">
  <table class="aq-table">
    {#if caption}
      <caption
        class={[hideCaption && "aq-sr-only"]}
        style:padding="0.6rem 0.85rem"
        style:font-weight="600"
        style:text-align="start"
      >
        {caption}
      </caption>
    {/if}
    <thead>
      <tr>
        {#each columns as col (col.key)}
          <th
            scope="col"
            class={[col.numeric && "is-numeric"]}
            style:inline-size={col.width}
            style:text-align={col.align}
          >
            {col.label}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#if rows.length === 0}
        <tr>
          <td
            colspan={Math.max(1, columns.length)}
            class="aq-muted"
            style:padding="var(--aq-space-5)"
            style:text-align="center"
          >
            {emptyMessage}
          </td>
        </tr>
      {:else}
        {#each rows as row, rowIdx (getRowKey(row, rowIdx))}
          <tr>
            {#each columns as col (col.key)}
              {#if col.rowHeader}
                <th
                  scope="row"
                  class={[col.numeric && "is-numeric"]}
                  style:text-align={col.align}
                >
                  {formatCell(col, row)}
                </th>
              {:else}
                <td
                  class={[col.numeric && "is-numeric"]}
                  style:text-align={col.align}
                >
                  {formatCell(col, row)}
                </td>
              {/if}
            {/each}
          </tr>
        {/each}
      {/if}
    </tbody>
  </table>
</div>
