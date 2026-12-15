<script setup lang="ts">
import ResponsiveDataTable, { type DataTableColumn } from '../../../components/global/ResponsiveDataTable.vue'
import { RouterLink } from 'vue-router'

const orders = [
  { id: '#NS-8241', customer: 'Olivia Rhye', initials: 'OR', tone: 'lavender', product: 'Everyday Tote', date: 'Oct 21, 2024', amount: '$128.00', status: 'Paid' },
  { id: '#NS-8240', customer: 'Phoenix Baker', initials: 'PB', tone: 'peach', product: 'Studio Hoodie', date: 'Oct 21, 2024', amount: '$84.00', status: 'Pending' },
  { id: '#NS-8239', customer: 'Lana Steiner', initials: 'LS', tone: 'mint', product: 'Ceramic Set', date: 'Oct 20, 2024', amount: '$216.00', status: 'Paid' },
  { id: '#NS-8238', customer: 'Demi Wilkinson', initials: 'DW', tone: 'sky', product: 'Weekend Duffle', date: 'Oct 20, 2024', amount: '$152.00', status: 'Refunded' },
]

const columns: DataTableColumn[] = [
  { key: 'id', label: 'ORDER' },
  { key: 'customer', label: 'CUSTOMER' },
  { key: 'product', label: 'PRODUCT' },
  { key: 'date', label: 'DATE' },
  { key: 'amount', label: 'AMOUNT' },
  { key: 'status', label: 'STATUS' },
]
</script>

<template>
  <section class="dashboard-card orders-card">
    <div class="card-heading orders-heading">
      <div>
        <h2 class="section-title">Recent orders <span class="table-count">8</span></h2>
        <p class="section-caption">Keep track of your latest transactions</p>
      </div>
      <RouterLink class="view-all-link" to="/orders">View all orders <i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
    </div>
    <ResponsiveDataTable
      :columns="columns"
      :rows="orders"
      row-key="id"
      export-file-name="recent-orders"
    >
      <template #cell-id="{ value }"><span class="order-id">{{ value }}</span></template>
      <template #cell-customer="{ row }">
        <span class="customer-cell">
          <span class="customer-avatar" :class="`avatar-${row.tone}`">{{ row.initials }}</span>
          {{ row.customer }}
        </span>
      </template>
      <template #cell-date="{ value }"><span class="muted-cell">{{ value }}</span></template>
      <template #cell-amount="{ value }"><span class="amount-cell">{{ value }}</span></template>
      <template #cell-status="{ row }">
        <span class="status-badge" :class="`status-${row.status.toLowerCase()}`"><i></i>{{ row.status }}</span>
      </template>
    </ResponsiveDataTable>
  </section>
</template>
