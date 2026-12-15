<script setup lang="ts" generic="TRow extends object">
import { computed, onBeforeUnmount, onMounted, ref, watch, type VNode } from 'vue'
import DropdownSelect from './DropdownSelect.vue'

export type DataTableColumn = {
  key: string
  label: string
  exportable?: boolean
}

const props = withDefaults(defineProps<{
  columns: readonly DataTableColumn[]
  rows: readonly TRow[]
  rowKey: string
  tableClass?: string
  exportFileName?: string
  emptyMessage?: string
}>(), {
  exportFileName: 'table-data',
  emptyMessage: 'No data available.',
})

defineSlots<Record<`cell-${string}`, (props: { row: TRow; value: unknown }) => VNode[]> & {
  'toolbar-search'?: () => VNode[]
  'empty-state'?: (props: { message: string }) => VNode[]
}>()

const pageSizeOptions = [10, 25, 50, 100].map((value) => ({ value, label: String(value) }))
const pageSize = ref(10)
const currentPage = ref(1)
const totalPages = computed(() => Math.max(1, Math.ceil(props.rows.length / pageSize.value)))
const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return props.rows.slice(start, start + pageSize.value)
})
const startItem = computed(() => props.rows.length === 0 ? 0 : (currentPage.value - 1) * pageSize.value + 1)
const endItem = computed(() => Math.min(currentPage.value * pageSize.value, props.rows.length))
const pageNumbers = computed(() => {
  if (props.rows.length === 0) return []

  const firstPage = Math.max(1, Math.min(currentPage.value - 2, totalPages.value - 4))
  const lastPage = Math.min(totalPages.value, firstPage + 4)
  return Array.from({ length: lastPage - firstPage + 1 }, (_, index) => firstPage + index)
})

watch([pageSize, () => props.rows], () => {
  currentPage.value = 1
})

const valueFor = (row: TRow, key: string): unknown => Reflect.get(row, key)
const displayValue = (value: unknown): string => value == null ? '—' : String(value)
const exportColumns = computed(() => props.columns.filter((column) => column.exportable !== false))
const exportFileName = computed(() =>
  props.exportFileName.trim().replace(/[^a-z0-9._-]+/gi, '-') || 'table-data',
)
const exportDropdown = ref<HTMLDetailsElement | null>(null)
const exportError = ref('')
const closeDropdownOnOutsideClick = (event: PointerEvent) => {
  if (
    exportDropdown.value
    && event.target instanceof Node
    && !exportDropdown.value.contains(event.target)
  ) {
    closeExportDropdown()
  }
}
const closeDropdownOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeExportDropdown()
  }
}

const csvCell = (value: unknown): string => {
  const text = displayValue(value)
  const safeText = /^[\t\r\n=+@-]/.test(text) ? `'${text}` : text
  return `"${safeText.replaceAll('"', '""')}"`
}

const escapeHtml = (value: string): string => {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }

  return value.replace(/[&<>"']/g, (character) => entities[character])
}

const closeExportDropdown = () => {
  if (exportDropdown.value) {
    exportDropdown.value.open = false
  }
}

const exportToExcel = () => {
  exportError.value = ''
  const csv = [
    exportColumns.value.map((column) => csvCell(column.label)).join(','),
    ...props.rows.map((row) =>
      exportColumns.value.map((column) => csvCell(valueFor(row, column.key))).join(','),
    ),
  ].join('\r\n')
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' })
  const downloadUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = downloadUrl
  link.download = `${exportFileName.value}.csv`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
  closeExportDropdown()
}

const exportToPdf = () => {
  exportError.value = ''
  const printWindow = window.open('', '_blank', 'width=1100,height=750')

  if (!printWindow) {
    exportError.value = 'Allow pop-ups to open the print view and save it as a PDF.'
    closeExportDropdown()
    return
  }

  printWindow.opener = null
  const title = escapeHtml(props.exportFileName)
  const headers = exportColumns.value
    .map((column) => `<th>${escapeHtml(column.label)}</th>`)
    .join('')
  const rows = props.rows.map((row) => `
    <tr>${exportColumns.value
      .map((column) => `<td>${escapeHtml(displayValue(valueFor(row, column.key)))}</td>`)
      .join('')}</tr>
  `).join('')

  printWindow.document.open()
  printWindow.document.write(`<!doctype html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <style>
          @page { size: landscape; margin: 14mm; }
          body { color: #24253b; font: 12px Arial, sans-serif; }
          h1 { margin: 0 0 6px; font-size: 20px; }
          p { margin: 0 0 18px; color: #696b7f; }
          table { width: 100%; border-collapse: collapse; }
          thead { display: table-header-group; }
          tr { break-inside: avoid; }
          th, td { padding: 7px 8px; border: 1px solid #dfe2eb; text-align: left; }
          th { background: #f3f4f8; font-size: 10px; text-transform: uppercase; }
          td { font-size: 10px; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <p>${props.rows.length} records · Exported ${escapeHtml(new Date().toLocaleString())}</p>
        <table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
      </body>
    </html>`)
  printWindow.document.close()
  printWindow.focus()
  printWindow.print()
  closeExportDropdown()
}

onMounted(() => {
  document.addEventListener('pointerdown', closeDropdownOnOutsideClick)
  document.addEventListener('keydown', closeDropdownOnEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', closeDropdownOnOutsideClick)
  document.removeEventListener('keydown', closeDropdownOnEscape)
})
</script>

<template>
  <div class="responsive-data-table">
    <div class="data-table-toolbar">
      <div class="data-table-page-size">
        <span class="data-table-page-size-label">Items per page</span>
        <DropdownSelect
          v-model="pageSize"
          label="Items per page"
          variant="compact"
          :options="pageSizeOptions"
        />
      </div>
      <div class="data-table-toolbar-actions">
        <div v-if="$slots['toolbar-search']" class="data-table-search">
          <slot name="toolbar-search"></slot>
        </div>
        <details ref="exportDropdown" class="data-table-export">
          <summary class="data-table-export-trigger" aria-label="Export table data">
            <i class="bi bi-download" aria-hidden="true"></i>
            <span>Export</span>
            <i class="bi bi-chevron-down data-table-export-chevron" aria-hidden="true"></i>
          </summary>
          <div class="data-table-export-menu">
            <button type="button" class="data-table-export-option" @click="exportToExcel">
              <i class="bi bi-file-earmark-spreadsheet" aria-hidden="true"></i>
              <span>
                <strong>Export to Excel</strong>
                <small>CSV file · opens in Excel</small>
              </span>
            </button>
            <button type="button" class="data-table-export-option" @click="exportToPdf">
              <i class="bi bi-file-earmark-pdf" aria-hidden="true"></i>
              <span>
                <strong>Print / save as PDF</strong>
                <small>Open a print-ready report</small>
              </span>
            </button>
          </div>
        </details>
      </div>
    </div>
    <p v-if="exportError" class="data-table-export-error" role="alert">{{ exportError }}</p>

    <div
      v-if="rows.length > 0"
      class="table-responsive data-table-scroll"
      role="region"
      aria-label="Scrollable table rows"
      tabindex="0"
    >
      <table class="table orders-table align-middle mb-0" :class="tableClass">
        <thead>
          <tr>
            <th v-for="column in columns" :key="column.key" scope="col">{{ column.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in paginatedRows"
            :key="displayValue(valueFor(row, rowKey))"
            class="data-table-row"
          >
            <td v-for="column in columns" :key="column.key">
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="valueFor(row, column.key)"
              >{{ displayValue(valueFor(row, column.key)) }}</slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="rows.length === 0" class="data-table-empty-state" role="status">
      <slot name="empty-state" :message="emptyMessage">
        <span class="data-table-empty-icon" aria-hidden="true">
          <i class="bi bi-inbox"></i>
        </span>
        <h3 class="data-table-empty-title">No records found</h3>
        <p class="data-table-empty-message">{{ emptyMessage }}</p>
      </slot>
    </div>

    <div v-if="paginatedRows.length > 0" class="data-table-cards">
      <article
        v-for="row in paginatedRows"
        :key="displayValue(valueFor(row, rowKey))"
        class="data-table-card"
      >
        <div class="data-table-card-heading">
          <slot
            :name="`cell-${columns[0].key}`"
            :row="row"
            :value="valueFor(row, columns[0].key)"
          >{{ displayValue(valueFor(row, columns[0].key)) }}</slot>
        </div>
        <dl class="data-table-card-fields">
          <div v-for="column in columns.slice(1)" :key="column.key" class="data-table-card-field">
            <dt>{{ column.label }}</dt>
            <dd>
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="valueFor(row, column.key)"
              >{{ displayValue(valueFor(row, column.key)) }}</slot>
            </dd>
          </div>
        </dl>
      </article>
    </div>
    <div class="data-table-footer">
      <p class="data-table-count mb-0">
        Showing {{ startItem }}–{{ endItem }} of {{ rows.length }} items
      </p>
      <nav class="data-table-pagination" aria-label="Table pagination">
        <button
          type="button"
          aria-label="First page"
          :disabled="currentPage === 1"
          @click="currentPage = 1"
        >
          <i class="bi bi-chevron-double-left" aria-hidden="true"></i>
        </button>
        <button
          type="button"
          aria-label="Previous page"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          <i class="bi bi-chevron-left" aria-hidden="true"></i>
        </button>
        <button
          v-for="page in pageNumbers"
          :key="page"
          type="button"
          :aria-label="`Page ${page}`"
          :aria-current="currentPage === page ? 'page' : undefined"
          class="data-table-page-number"
          :class="{ 'is-current': currentPage === page }"
          @click="currentPage = page"
        >
          {{ page }}
        </button>
        <button
          type="button"
          aria-label="Next page"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          <i class="bi bi-chevron-right" aria-hidden="true"></i>
        </button>
        <button
          type="button"
          aria-label="Last page"
          :disabled="currentPage === totalPages"
          @click="currentPage = totalPages"
        >
          <i class="bi bi-chevron-double-right" aria-hidden="true"></i>
        </button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.data-table-toolbar {
  position: relative;
  z-index: 6;
  display: flex;
  min-height: 58px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 20px;
}

.data-table-search {
  display: flex;
  width: 220px;
  min-width: 0;
  flex: 0 1 260px;
  justify-content: flex-end;
}

.data-table-toolbar-actions {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-left: auto;
}

.data-table-export {
  position: relative;
  z-index: 1;
  flex: 0 0 auto;
}

.data-table-export[open] {
  z-index: 30;
}

.data-table-export-trigger {
  display: flex;
  height: 34px;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  border: 1px solid #e4e5ed;
  border-radius: 8px;
  color: #55576c;
  background: #fff;
  font-size: 10px;
  font-weight: 600;
  list-style: none;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}

.data-table-export-trigger::-webkit-details-marker {
  display: none;
}

.data-table-export-trigger:hover,
.data-table-export[open] .data-table-export-trigger {
  border-color: #cbc9e5;
  color: var(--color-primary);
  background: #fcfbff;
}

.data-table-export-chevron {
  color: #858798;
  font-size: 9px;
  transition: transform 0.15s ease;
}

.data-table-export[open] .data-table-export-chevron {
  transform: rotate(180deg);
}

.data-table-export-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 30;
  width: 244px;
  padding: 6px;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 12px 30px rgb(34 36 58 / 14%);
}

.data-table-export-option {
  display: flex;
  width: 100%;
  min-height: 56px;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: 0;
  border-radius: 7px;
  color: var(--color-text-heading);
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.data-table-export-option:hover,
.data-table-export-option:focus-visible {
  background: var(--color-primary-soft);
  outline: 0;
}

.data-table-export-option > i {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border-radius: 8px;
  background: var(--color-primary-tint);
  color: var(--color-primary);
  font-size: 15px;
}

.data-table-export-option:first-child > i {
  color: var(--color-success);
  background: var(--color-success-background);
}

.data-table-export-option:last-child > i {
  color: var(--color-danger);
  background: var(--color-danger-background);
}

.data-table-export-option > span {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.data-table-export-option strong {
  font-size: 10px;
  font-weight: 600;
}

.data-table-export-option small {
  color: var(--color-text-muted);
  font-size: 9px;
}

.data-table-export-error {
  padding: 0 20px 10px;
  margin: 0;
  color: var(--color-danger);
  font-size: 10px;
}

.data-table-footer {
  display: flex;
  min-height: 58px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 20px;
  border-top: 1px solid #f0f0f4;
  color: #77798b;
  font-size: 10px;
}

.data-table-count {
  white-space: nowrap;
}

.data-table-page-size {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
  color: #77798b;
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.data-table-pagination {
  display: flex;
  align-items: center;
  gap: 4px;
}

.data-table-pagination button {
  display: grid;
  min-width: 29px;
  height: 29px;
  place-items: center;
  padding: 0 7px;
  border: 1px solid transparent;
  border-radius: 6px;
  color: #696b7f;
  background: transparent;
  font: inherit;
}

.data-table-pagination button:not(.data-table-page-number):hover:not(:disabled) {
  border-color: #e8e6fa;
  color: #6459d7;
  background: #f5f4ff;
}

.data-table-pagination button.data-table-page-number {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: transparent;
}

.data-table-pagination button.data-table-page-number:hover:not(:disabled) {
  color: #fff;
  background: var(--color-primary);
}

.data-table-pagination button.data-table-page-number.is-current,
.data-table-pagination button.data-table-page-number.is-current:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: #fff;
  background: var(--color-primary);
}

.data-table-pagination button:disabled {
  color: #c5c6cf;
  cursor: not-allowed;
}

.data-table-scroll {
  max-width: 100%;
  max-height: 420px;
  overflow: auto;
  overscroll-behavior: contain;
}

.data-table-scroll :deep(.orders-table thead th) {
  position: sticky;
  z-index: 4;
  top: 0;
}

.data-table-scroll :deep(.orders-table thead th:first-child) {
  z-index: 5;
}

.data-table-cards {
  display: none;
}

.data-table-empty-state {
  display: grid;
  min-height: 220px;
  align-content: center;
  justify-items: center;
  gap: 8px;
  padding: 24px;
  border-top: 1px solid #f0f0f4;
  text-align: center;
}

.data-table-empty-icon {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  margin-bottom: 4px;
  border-radius: 12px;
  color: var(--color-primary);
  background: var(--color-primary-tint);
  font-size: 18px;
}

.data-table-empty-title {
  margin: 0;
  color: var(--color-text-heading);
  font-size: 13px;
  font-weight: 600;
}

.data-table-empty-message {
  max-width: 360px;
  margin: 0;
  color: var(--color-text-muted);
  font-size: 11px;
}

:deep(.orders-table thead th:first-child),
:deep(.orders-table tbody td:first-child) {
  position: sticky;
  left: 0;
  box-shadow: 1px 0 0 #f0f0f4;
}

:deep(.orders-table thead th:first-child) {
  z-index: 3;
}

:deep(.orders-table tbody td:first-child) {
  z-index: 2;
  background: #fff;
}

:deep(.orders-table tbody tr:nth-child(even) > td:first-child) {
  background: #f7f9fc;
}

@media (max-width: 991.98px) {
  .data-table-toolbar {
    flex-wrap: wrap;
    justify-content: center;
  }

  .data-table-search {
    display: flex;
    width: 260px;
    flex: 0 1 260px;
    justify-content: center;
    margin-left: 0;
  }

  .data-table-toolbar-actions {
    flex: 1 0 100%;
    flex-wrap: wrap;
    justify-content: center;
    margin-left: 0;
  }

  .data-table-export-menu {
    right: auto;
    left: 50%;
    transform: translateX(-50%);
  }

  .data-table-footer {
    flex-wrap: wrap;
    justify-content: center;
  }

  .data-table-count {
    text-align: center;
  }

  .data-table-pagination {
    justify-content: center;
  }

  .data-table-scroll {
    display: none;
  }

  .data-table-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 10px;
    padding: 0 14px 14px;
  }

  .data-table-card {
    min-width: 0;
    padding: 13px;
    border: 1px solid #eeeff4;
    border-radius: 9px;
    background: #fff;
  }

  .data-table-card-heading {
    min-width: 0;
    padding-bottom: 10px;
    border-bottom: 1px solid #f0f0f4;
    color: #414358;
    font-size: 12px;
    font-weight: 600;
  }

  .data-table-card-fields {
    display: grid;
    gap: 9px;
    margin: 10px 0 0;
  }

  .data-table-card-field {
    display: flex;
    min-width: 0;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    color: #696b7f;
    font-size: 11px;
  }

  .data-table-card-field dt {
    color: #9698a9;
    font-weight: 400;
  }

  .data-table-card-field dd {
    min-width: 0;
    margin: 0;
    text-align: right;
  }

}

@media (max-width: 575.98px) {
  .data-table-toolbar {
    gap: 10px;
    padding: 12px 14px;
  }

  .data-table-search {
    width: 260px;
    flex-basis: 260px;
  }

  .data-table-footer {
    flex-wrap: wrap;
    padding: 12px 14px;
  }

  .data-table-count {
    flex: 1 0 100%;
  }

  .data-table-page-size {
    font-size: 9px;
  }

  .data-table-pagination {
    margin-left: 0;
  }
}
</style>
