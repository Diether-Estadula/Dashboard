<script setup lang="ts">
import { computed, ref } from 'vue'
import DropdownSelect, { type DropdownSelectOption } from '../../components/global/DropdownSelect.vue'
import OrdersPageSkeleton from './components/OrdersPageSkeleton.vue'
import ResponsiveDataTable, { type DataTableColumn } from '../../components/global/ResponsiveDataTable.vue'
import UserAvatar from '../../components/global/UserAvatar.vue'
import { useDemoPageLoading } from '../../composables/useDemoPageLoading'
import type { Order, OrderStatus } from './types/order'
import './styles/orders-view.css'

const orders = ref<Order[]>([
  { id: '#NS-8241', customer: 'Olivia Rhye', email: 'olivia.rhye@example.com', avatarUrl: '/images/avatars/ava-bennett.svg', product: 'Everyday Tote × 2', date: 'Oct 21, 2024', amount: 128, paymentMethod: 'Visa ···· 4242', status: 'Paid' },
  { id: '#NS-8240', customer: 'Phoenix Baker', email: 'phoenix.baker@example.com', avatarUrl: '/images/avatars/noah-patel.svg', product: 'Studio Hoodie', date: 'Oct 21, 2024', amount: 84, paymentMethod: 'PayPal', status: 'Pending' },
  { id: '#NS-8239', customer: 'Lana Steiner', email: 'lana.steiner@example.com', avatarUrl: '/images/avatars/mia-chen.svg', product: 'Ceramic Set × 3', date: 'Oct 20, 2024', amount: 216, paymentMethod: 'Visa ···· 1881', status: 'Paid' },
  { id: '#NS-8238', customer: 'Demi Wilkinson', email: 'demi.wilkinson@example.com', avatarUrl: '/images/avatars/ethan-brooks.svg', product: 'Weekend Duffle', date: 'Oct 20, 2024', amount: 152, paymentMethod: 'Mastercard ···· 0152', status: 'Refunded' },
  { id: '#NS-8237', customer: 'Candice Wu', email: 'candice.wu@example.com', avatarUrl: '/images/avatars/sofia-martinez.svg', product: 'Studio Hoodie × 2', date: 'Oct 19, 2024', amount: 168, paymentMethod: 'Visa ···· 4242', status: 'Paid' },
  { id: '#NS-8236', customer: 'Natali Craig', email: 'natali.craig@example.com', avatarUrl: '/images/avatars/liam-johnson.svg', product: 'Everyday Tote', date: 'Oct 19, 2024', amount: 48, paymentMethod: 'PayPal', status: 'Pending' },
  { id: '#NS-8235', customer: 'Drew Cano', email: 'drew.cano@example.com', avatarUrl: '/images/avatars/harper-kim.svg', product: 'Stoneware Vase', date: 'Oct 18, 2024', amount: 58, paymentMethod: 'Visa ···· 4242', status: 'Paid' },
  { id: '#NS-8234', customer: 'Orlando Diggs', email: 'orlando.diggs@example.com', avatarUrl: '/images/avatars/oliver-davis.svg', product: 'Signature Tee × 3', date: 'Oct 18, 2024', amount: 96, paymentMethod: 'Mastercard ···· 0152', status: 'Paid' },
  { id: '#NS-8233', customer: 'Andi Lane', email: 'andi.lane@example.com', avatarUrl: '/images/avatars/grace-wilson.svg', product: 'Ceramic Set', date: 'Oct 17, 2024', amount: 72, paymentMethod: 'PayPal', status: 'Pending' },
  { id: '#NS-8232', customer: 'Kate Morrison', email: 'kate.morrison@example.com', avatarUrl: '/images/avatars/lucas-brown.svg', product: 'Canvas Backpack', date: 'Oct 17, 2024', amount: 96, paymentMethod: 'Visa ···· 1881', status: 'Paid' },
  { id: '#NS-8231', customer: 'Hedy Fry', email: 'hedy.fry@example.com', avatarUrl: '/images/avatars/amelia-garcia.svg', product: 'Travel Pouch', date: 'Oct 16, 2024', amount: 28, paymentMethod: 'Visa ···· 4242', status: 'Paid' },
  { id: '#NS-8230', customer: 'Jorge Ruiz', email: 'jorge.ruiz@example.com', avatarUrl: '/images/avatars/henry-moore.svg', product: 'Everyday Cap', date: 'Oct 16, 2024', amount: 34, paymentMethod: 'Mastercard ···· 0152', status: 'Refunded' },
])

const searchQuery = ref('')
const selectedStatus = ref<'all' | OrderStatus>('all')
const isLoading = useDemoPageLoading()
const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const statusOptions: DropdownSelectOption<'all' | OrderStatus>[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'Paid', label: 'Paid' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Refunded', label: 'Refunded' },
]
const columns: DataTableColumn[] = [
  { key: 'id', label: 'ORDER' },
  { key: 'customer', label: 'CUSTOMER' },
  { key: 'product', label: 'PRODUCT' },
  { key: 'date', label: 'DATE' },
  { key: 'amountLabel', label: 'TOTAL' },
  { key: 'paymentMethod', label: 'PAYMENT' },
  { key: 'status', label: 'STATUS' },
]
const filteredOrders = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return orders.value
    .filter((order) =>
      (!query || [order.id, order.customer, order.email, order.product, order.paymentMethod, order.status]
        .some((value) => value.toLowerCase().includes(query)))
      && (selectedStatus.value === 'all' || order.status === selectedStatus.value),
    )
    .map((order) => ({ ...order, amountLabel: currencyFormatter.format(order.amount) }))
})
const emptyMessage = computed(() => searchQuery.value.trim()
  ? `No orders match “${searchQuery.value.trim()}”.`
  : 'No orders match the selected filters.')
const orderStats = computed(() => [
  {
    label: 'Total orders',
    value: String(orders.value.length),
    detail: 'All transactions',
    icon: 'bi-bag-check',
    tone: 'blue',
  },
  {
    label: 'Paid sales',
    value: currencyFormatter.format(orders.value
      .filter((order) => order.status === 'Paid')
      .reduce((total, order) => total + order.amount, 0)),
    detail: 'From paid orders',
    icon: 'bi-currency-dollar',
    tone: 'green',
  },
  {
    label: 'Pending',
    value: String(orders.value.filter((order) => order.status === 'Pending').length),
    detail: 'Awaiting payment',
    icon: 'bi-hourglass-split',
    tone: 'orange',
  },
  {
    label: 'Refunded',
    value: String(orders.value.filter((order) => order.status === 'Refunded').length),
    detail: 'Payments returned',
    icon: 'bi-arrow-counterclockwise',
    tone: 'violet',
  },
])

const clearFilters = () => {
  searchQuery.value = ''
  selectedStatus.value = 'all'
}
const statusClass = (status: OrderStatus) => `orders-status-${status.toLowerCase()}`
</script>

<template>
  <OrdersPageSkeleton v-if="isLoading" />
  <template v-else>
    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div>
        <p class="eyebrow mb-2">SALES</p>
        <h1 class="page-title mb-1">Orders</h1>
        <p class="page-subtitle mb-0">Review customer purchases and payment status.</p>
      </div>
    </section>

    <section class="orders-stats-grid" aria-label="Order summary">
      <article v-for="stat in orderStats" :key="stat.label" class="orders-stat-card">
        <span class="orders-stat-icon" :class="`orders-stat-icon-${stat.tone}`">
          <i class="bi" :class="stat.icon" aria-hidden="true"></i>
        </span>
        <div class="orders-stat-copy">
          <span>{{ stat.label }}</span>
          <strong>{{ stat.value }}</strong>
          <small>{{ stat.detail }}</small>
        </div>
      </article>
    </section>

    <section class="dashboard-card orders-management-card">
      <div class="orders-management-heading">
        <div>
          <h2 class="section-title">All orders <span class="table-count">{{ filteredOrders.length }}</span></h2>
          <p class="section-caption">A complete list of customer transactions.</p>
        </div>
      </div>

      <div class="orders-filters" role="group" aria-label="Order filters">
        <span class="orders-filter-title"><i class="bi bi-funnel" aria-hidden="true"></i>Filters</span>
        <div class="orders-filter-control">
          <span>Status</span>
          <DropdownSelect v-model="selectedStatus" label="Filter by order status" :options="statusOptions" />
        </div>
        <button type="button" class="orders-filter-reset" @click="clearFilters">Clear filters</button>
      </div>

      <ResponsiveDataTable
        :columns="columns"
        :rows="filteredOrders"
        row-key="id"
        table-class="orders-management-table"
        export-file-name="orders"
        :empty-message="emptyMessage"
      >
        <template #toolbar-search>
          <label class="orders-search">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input v-model="searchQuery" type="search" placeholder="Search orders..." aria-label="Search orders" />
          </label>
        </template>
        <template #empty-state="{ message }">
          <div class="orders-empty-state">
            <span class="orders-empty-icon" aria-hidden="true"><i class="bi bi-bag"></i></span>
            <h3>No orders found</h3>
            <p>{{ message }}</p>
            <button type="button" @click="clearFilters">Clear search and filters</button>
          </div>
        </template>
        <template #cell-id="{ value }"><span class="order-id">{{ value }}</span></template>
        <template #cell-customer="{ row }">
          <span class="orders-customer-cell">
            <UserAvatar :src="row.avatarUrl" />
            <span class="orders-customer-copy">
              <strong>{{ row.customer }}</strong>
              <small>{{ row.email }}</small>
            </span>
          </span>
        </template>
        <template #cell-date="{ value }"><span class="orders-muted-cell">{{ value }}</span></template>
        <template #cell-amountLabel="{ value }"><span class="orders-amount-cell">{{ value }}</span></template>
        <template #cell-status="{ row }">
          <span class="orders-status-badge" :class="statusClass(row.status)">
            <i aria-hidden="true"></i>{{ row.status }}
          </span>
        </template>
      </ResponsiveDataTable>
    </section>

    <footer class="dashboard-footer">© 2024 Northstar. All rights reserved.</footer>
  </template>
</template>
