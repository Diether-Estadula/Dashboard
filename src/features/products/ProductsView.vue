<script setup lang="ts">
import { computed, ref } from 'vue'
import DropdownSelect, { type DropdownSelectOption } from '../../components/global/DropdownSelect.vue'
import ToastAlert from '../../components/global/ToastAlert.vue'
import StatCard from '../../components/global/StatCard.vue'
import ResponsiveDataTable, { type DataTableColumn } from '../../components/global/ResponsiveDataTable.vue'
import ProductFormModal from './components/ProductFormModal.vue'
import ProductsPageSkeleton from './components/ProductsPageSkeleton.vue'
import ProductActionsMenu from './components/ProductActionsMenu.vue'
import ProductImage from './components/ProductImage.vue'
import { useDemoPageLoading } from '../../composables/useDemoPageLoading'
import type { Product, ProductFormMode, ProductFormValues, ProductStatus } from './types/product'
import './styles/product-actions-menu.css'
import './styles/product-form-modal.css'
import './styles/products-view.css'

const stats = [
  {
    label: 'Total products',
    value: '248',
    change: '+8.4%',
    comparison: 'vs. last month',
    icon: 'bi-box-seam',
    tone: 'violet',
  },
  {
    label: 'Units in stock',
    value: '1,842',
    change: '+6.1%',
    comparison: 'vs. last month',
    icon: 'bi-boxes',
    tone: 'blue',
  },
  {
    label: 'Low stock items',
    value: '12',
    change: '3 resolved',
    comparison: 'this week',
    icon: 'bi-exclamation-triangle',
    tone: 'orange',
  },
  {
    label: 'Inventory value',
    value: '$18,420',
    change: '+4.6%',
    comparison: 'vs. last month',
    icon: 'bi-currency-dollar',
    tone: 'green',
  },
]

const products: Product[] = [
  { name: 'Everyday Tote', sku: 'TOTE-001', category: 'Accessories', variant: 'Natural / One size', price: '$48.00', stock: 86, sold: 248, supplier: 'Harbor Goods', updated: 'Oct 18, 2024', status: 'Active', imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Studio Hoodie', sku: 'HOOD-002', category: 'Apparel', variant: 'Oatmeal / M', price: '$84.00', stock: 12, sold: 184, supplier: 'Northstar Studio', updated: 'Oct 17, 2024', status: 'Active', imageUrl: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Ceramic Set', sku: 'CERA-003', category: 'Home', variant: 'Cloud / 4 piece', price: '$72.00', stock: 4, sold: 96, supplier: 'Clay & Co.', updated: 'Oct 16, 2024', status: 'Low stock', imageUrl: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Weekend Duffle', sku: 'DUFF-004', category: 'Accessories', variant: 'Olive / One size', price: '$120.00', stock: 0, sold: 72, supplier: 'Trailcraft', updated: 'Oct 15, 2024', status: 'Out of stock', imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Signature Tee', sku: 'TEE-005', category: 'Apparel', variant: 'White / L', price: '$32.00', stock: 64, sold: 210, supplier: 'Northstar Studio', updated: 'Oct 14, 2024', status: 'Active', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Stoneware Vase', sku: 'VASE-006', category: 'Home', variant: 'Sand / Medium', price: '$58.00', stock: 18, sold: 53, supplier: 'Clay & Co.', updated: 'Oct 12, 2024', status: 'Draft', imageUrl: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Canvas Backpack', sku: 'PACK-007', category: 'Accessories', variant: 'Forest / One size', price: '$96.00', stock: 28, sold: 48, supplier: 'Trailcraft', updated: 'Oct 11, 2024', status: 'Active', imageUrl: 'https://images.unsplash.com/photo-1622560480654-d96214fdc887?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Linen Throw', sku: 'THRW-008', category: 'Home', variant: 'Oatmeal / Large', price: '$68.00', stock: 15, sold: 37, supplier: 'Harbor Goods', updated: 'Oct 10, 2024', status: 'Low stock', imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Travel Pouch', sku: 'POUCH-009', category: 'Accessories', variant: 'Clay / Small', price: '$28.00', stock: 42, sold: 116, supplier: 'Trailcraft', updated: 'Oct 09, 2024', status: 'Active', imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Ceramic Mug', sku: 'MUG-010', category: 'Home', variant: 'Cloud / 12 oz', price: '$24.00', stock: 0, sold: 91, supplier: 'Clay & Co.', updated: 'Oct 08, 2024', status: 'Out of stock', imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Everyday Cap', sku: 'CAP-011', category: 'Apparel', variant: 'Navy / One size', price: '$34.00', stock: 51, sold: 73, supplier: 'Northstar Studio', updated: 'Oct 07, 2024', status: 'Active', imageUrl: 'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=120&h=120&q=80' },
  { name: 'Desk Organizer', sku: 'DESK-012', category: 'Home', variant: 'Walnut / Small', price: '$42.00', stock: 9, sold: 29, supplier: 'Harbor Goods', updated: 'Oct 06, 2024', status: 'Draft', imageUrl: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=120&h=120&q=80' },
]

const searchQuery = ref('')
const selectedCategory = ref('all')
const selectedStatus = ref<'all' | ProductStatus>('all')
const productFormOpen = ref(false)
const productFormMode = ref<ProductFormMode>('add')
const activeProduct = ref<Product | null>(null)
const toastVisible = ref(false)
const toastMessage = ref('')
const isLoading = useDemoPageLoading()
const productCategories = [...new Set(products.map((product) => product.category))]
const productStatuses: ProductStatus[] = ['Active', 'Low stock', 'Out of stock', 'Draft']
const categoryOptions: DropdownSelectOption<string>[] = [
  { value: 'all', label: 'All categories' },
  ...productCategories.map((category) => ({ value: category, label: category })),
]
const statusOptions: DropdownSelectOption<'all' | Product['status']>[] = [
  { value: 'all', label: 'All statuses' },
  ...productStatuses.map((status) => ({ value: status, label: status })),
]
const emptyProductsMessage = computed(() => {
  const query = searchQuery.value.trim()
  return query
    ? `No products match “${query}”.`
    : 'No products match the selected filters.'
})

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return products.filter((product) =>
    (!query || [product.name, product.sku, product.category, product.supplier, product.status]
      .some((value) => value.toLowerCase().includes(query)))
    && (selectedCategory.value === 'all' || product.category === selectedCategory.value)
    && (selectedStatus.value === 'all' || product.status === selectedStatus.value),
  )
})

const statusClass = (status: Product['status']) => `status-${status.toLowerCase().replaceAll(' ', '-')}`
const clearFilters = () => {
  selectedCategory.value = 'all'
  selectedStatus.value = 'all'
}
const clearSearchAndFilters = () => {
  searchQuery.value = ''
  clearFilters()
}
const openProductModal = (mode: ProductFormMode, product: Product | null = null) => {
  toastVisible.value = false
  productFormMode.value = mode
  activeProduct.value = product
  productFormOpen.value = true
}
const handleProductSaved = (values: ProductFormValues) => {
  toastMessage.value = productFormMode.value === 'add'
    ? `${values.name} was added successfully.`
    : `${values.name} changes were saved successfully.`
  toastVisible.value = true
}
const handleProductDeleteConfirmed = () => {
  const productName = activeProduct.value?.name
  if (!productName) return

  toastMessage.value = `Delete confirmed for ${productName}. The sample product remains unchanged.`
  toastVisible.value = true
}

const productColumns: DataTableColumn[] = [
  { key: 'name', label: 'PRODUCT' },
  { key: 'sku', label: 'SKU' },
  { key: 'category', label: 'CATEGORY' },
  { key: 'price', label: 'PRICE' },
  { key: 'stock', label: 'IN STOCK' },
  { key: 'sold', label: 'SOLD' },
  { key: 'supplier', label: 'SUPPLIER' },
  { key: 'updated', label: 'LAST UPDATED' },
  { key: 'status', label: 'STATUS' },
  { key: 'actions', label: 'ACTIONS', exportable: false },
]

</script>

<template>
  <ProductsPageSkeleton v-if="isLoading" />
  <template v-else>
    <section class="page-heading d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div>
        <p class="eyebrow mb-2">CATALOG</p>
        <h1 class="page-title mb-1">Products</h1>
        <p class="page-subtitle mb-0">Manage your catalog, stock levels, and product performance.</p>
      </div>
      <button type="button" class="btn products-add-button" @click="openProductModal('add')">
        <i class="bi bi-plus-lg me-2" aria-hidden="true"></i>Add product
      </button>
    </section>

    <section class="stats-grid" aria-label="Product inventory overview">
      <StatCard v-for="stat in stats" :key="stat.label" v-bind="stat" />
    </section>

    <section class="dashboard-row dashboard-card products-card">
      <div class="products-toolbar">
        <div>
          <h2 class="section-title">All products</h2>
          <p class="section-caption">Your product catalog and current inventory</p>
        </div>
      </div>

      <div class="products-filters" role="group" aria-label="Product filters">
        <span class="products-filter-title"><i class="bi bi-funnel" aria-hidden="true"></i>Filters</span>
        <div class="products-filter-control">
          <span>Category</span>
          <DropdownSelect
            v-model="selectedCategory"
            label="Filter by category"
            :options="categoryOptions"
          />
        </div>
        <div class="products-filter-control">
          <span>Status</span>
          <DropdownSelect
            v-model="selectedStatus"
            label="Filter by status"
            :options="statusOptions"
          />
        </div>
        <button type="button" class="products-filter-reset" @click="clearFilters">Clear filters</button>
      </div>

      <ResponsiveDataTable
        :columns="productColumns"
        :rows="filteredProducts"
        row-key="sku"
        table-class="products-table"
        export-file-name="products"
        :empty-message="emptyProductsMessage"
      >
        <template #toolbar-search>
          <label class="products-search">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input v-model="searchQuery" type="search" placeholder="Search products..." aria-label="Search products" />
          </label>
        </template>
        <template #empty-state="{ message }">
          <div class="products-empty-state">
            <span class="products-empty-icon" aria-hidden="true">
              <i class="bi bi-search"></i>
            </span>
            <h3>No products found</h3>
            <p>{{ message }}</p>
            <button type="button" class="products-empty-reset" @click="clearSearchAndFilters">
              Clear search and filters
            </button>
          </div>
        </template>
        <template #cell-name="{ row }">
          <span class="product-cell">
            <ProductImage class="product-thumbnail" :src="row.imageUrl" :alt="row.name" />
            <span class="product-copy"><strong>{{ row.name }}</strong><small>{{ row.variant }}</small></span>
          </span>
        </template>
        <template #cell-sku="{ value }"><span class="order-id">{{ value }}</span></template>
        <template #cell-price="{ value }"><span class="amount-cell">{{ value }}</span></template>
        <template #cell-status="{ row }">
          <span class="status-badge" :class="statusClass(row.status)"><i></i>{{ row.status }}</span>
        </template>
        <template #cell-actions="{ row }">
          <ProductActionsMenu
            :product-name="row.name"
            @view="openProductModal('view', row)"
            @edit="openProductModal('edit', row)"
            @delete="openProductModal('delete', row)"
          />
        </template>
      </ResponsiveDataTable>
    </section>

    <ProductFormModal
      :open="productFormOpen"
      :mode="productFormMode"
      :product="activeProduct"
      :categories="productCategories"
      @close="productFormOpen = false"
      @save="handleProductSaved"
      @edit="openProductModal('edit', activeProduct)"
      @delete="handleProductDeleteConfirmed"
    />
    <ToastAlert
      :show="toastVisible"
      :message="toastMessage"
      @close="toastVisible = false"
    />

    <footer class="dashboard-footer">© 2024 Northstar. All rights reserved.</footer>
  </template>
</template>
