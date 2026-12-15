<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import DropdownSelect, { type DropdownSelectOption } from '../../../components/global/DropdownSelect.vue'
import ProductImage from './ProductImage.vue'
import type { Product, ProductFormMode, ProductFormValues, ProductStatus } from '../types/product'

const props = defineProps<{
  open: boolean
  mode: ProductFormMode
  product: Product | null
  categories: readonly string[]
}>()

const emit = defineEmits<{
  close: []
  save: [values: ProductFormValues]
  edit: []
  delete: []
}>()

type EditableProductForm = Omit<ProductFormValues, 'price' | 'stock'> & {
  price: number | ''
  stock: number | ''
}
type RequiredProductField = 'name' | 'sku' | 'category' | 'price' | 'stock'

const emptyForm = (): EditableProductForm => ({
  name: '',
  sku: '',
  category: '',
  variant: '',
  price: '',
  stock: '',
  supplier: '',
  status: 'Active',
})

const form = ref<EditableProductForm>(emptyForm())
const priceDraft = ref('')
const stockDraft = ref('')
const imageUploadError = ref('')
const imagePreviewUrl = ref('')
let uploadedImageObjectUrl: string | null = null
const touched = reactive<Record<RequiredProductField, boolean>>({
  name: false,
  sku: false,
  category: false,
  price: false,
  stock: false,
})
const statusOptions: DropdownSelectOption<ProductStatus>[] = [
  { value: 'Active', label: 'Active' },
  { value: 'Low stock', label: 'Low stock' },
  { value: 'Out of stock', label: 'Out of stock' },
  { value: 'Draft', label: 'Draft' },
]
const title = computed(() => ({
  add: 'Add product',
  view: 'Product details',
  edit: 'Edit product',
  delete: 'Delete product?',
})[props.mode])
const description = computed(() => ({
  add: 'Add the details for your new catalog item.',
  view: 'Review the product information in your catalog.',
  edit: 'Update the product information below.',
  delete: 'Confirm this action for the selected catalog item.',
})[props.mode])
const isReadOnly = computed(() => props.mode === 'view' || props.mode === 'delete')
const fieldErrors = computed<Record<RequiredProductField, string>>(() => {
  const price = priceDraft.value.replaceAll(',', '').trim()
  const stock = stockDraft.value.replaceAll(',', '').trim()
  const parsedPrice = Number(price)

  return {
    name: form.value.name.trim() ? '' : 'Enter a product name.',
    sku: form.value.sku.trim() ? '' : 'Enter a SKU.',
    category: form.value.category.trim() ? '' : 'Enter a product category.',
    price: !price
      ? 'Enter a price.'
      : price.endsWith('.')
        ? 'Finish entering the cents after the decimal point.'
      : !Number.isFinite(parsedPrice)
        || parsedPrice < 0
        || Number(parsedPrice.toFixed(2)) !== parsedPrice
        ? 'Enter a price of $0 or more, using up to two decimal places.'
        : '',
    stock: !stock
      ? 'Enter a stock quantity.'
      : !/^\d+$/.test(stock)
        ? 'Enter a whole-number stock quantity of 0 or more.'
        : '',
  }
})
const canSubmit = computed(() => Object.values(fieldErrors.value).every((error) => !error))
const validationMessage = computed(() => {
  const errors = Object.values(fieldErrors.value).filter(Boolean)
  return errors.length ? `Complete the form before saving: ${errors.join(' ')}` : ''
})
const dialog = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const deleteCancelButton = ref<HTMLButtonElement | null>(null)
let previousFocus: HTMLElement | null = null
let previousBodyOverflow = ''

const formatNumberDraft = (value: string) => {
  const isNegative = value.trimStart().startsWith('-')
  const digitsAndDots = value.replace(/[^\d.]/g, '')
  const decimalIndex = digitsAndDots.indexOf('.')
  const integerPart = decimalIndex < 0 ? digitsAndDots : digitsAndDots.slice(0, decimalIndex)
  const decimalPart = decimalIndex < 0
    ? ''
    : digitsAndDots.slice(decimalIndex + 1).replaceAll('.', '')
  const hasDecimal = decimalIndex >= 0
  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, '')
  const groupedInteger = normalizedInteger.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const visibleInteger = groupedInteger || (hasDecimal ? '0' : '')

  return `${isNegative ? '-' : ''}${visibleInteger}${hasDecimal ? `.${decimalPart}` : ''}`
}

const numericValueFromDraft = (draft: string): number | '' => {
  const normalized = draft.replaceAll(',', '')
  if (!normalized || normalized === '-' || normalized.endsWith('.')) return ''

  const value = Number(normalized)
  return Number.isFinite(value) ? value : ''
}

const getCaretPosition = (value: string, characterCount: number) => {
  if (characterCount <= 0) return 0

  let count = 0
  for (let index = 0; index < value.length; index += 1) {
    if (/[\d.-]/.test(value[index])) count += 1
    if (count === characterCount) return index + 1
  }

  return value.length
}

const updateNumberDraft = (field: 'price' | 'stock', event: Event) => {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return

  const originalValue = input.value
  const caret = input.selectionStart ?? originalValue.length
  const charactersBeforeCaret = originalValue
    .slice(0, caret)
    .split('')
    .filter((character) => /[\d.-]/.test(character))
    .length
  const normalizedOriginal = originalValue.replace(/[^\d.-]/g, '').replace(/^-/, '')
  const leadingDecimalOffset = normalizedOriginal.startsWith('.') ? 1 : 0
  const formattedValue = formatNumberDraft(originalValue)
  const nextCaret = getCaretPosition(formattedValue, charactersBeforeCaret + leadingDecimalOffset)

  input.value = formattedValue
  if (field === 'price') {
    priceDraft.value = formattedValue
    form.value.price = numericValueFromDraft(formattedValue)
  } else {
    stockDraft.value = formattedValue
    form.value.stock = numericValueFromDraft(formattedValue)
  }

  void nextTick().then(() => input.setSelectionRange(nextCaret, nextCaret))
}

const releaseUploadedImage = () => {
  if (uploadedImageObjectUrl) {
    URL.revokeObjectURL(uploadedImageObjectUrl)
    uploadedImageObjectUrl = null
  }
}

const handleImageChange = (event: Event) => {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return

  const file = input.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    imageUploadError.value = 'Choose an image file to use as the product photo.'
    input.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    imageUploadError.value = 'The product photo must be 5 MB or smaller.'
    input.value = ''
    return
  }

  releaseUploadedImage()
  uploadedImageObjectUrl = URL.createObjectURL(file)
  imagePreviewUrl.value = uploadedImageObjectUrl
  imageUploadError.value = ''
}

const populateForm = () => {
  releaseUploadedImage()
  imagePreviewUrl.value = props.mode !== 'add' && props.mode !== 'delete'
    ? props.product?.imageUrl || ''
    : ''
  imageUploadError.value = ''
  touched.name = false
  touched.sku = false
  touched.category = false
  touched.price = false
  touched.stock = false

  if (props.mode === 'add' || props.mode === 'delete' || !props.product) {
    form.value = emptyForm()
    priceDraft.value = ''
    stockDraft.value = ''
    return
  }

  const price = Number(props.product.price.replace(/[^0-9.]/g, ''))
  form.value = {
    name: props.product.name,
    sku: props.product.sku,
    category: props.product.category,
    variant: props.product.variant,
    price,
    stock: props.product.stock,
    supplier: props.product.supplier,
    status: props.product.status,
  }
  priceDraft.value = formatNumberDraft(price.toFixed(2))
  stockDraft.value = formatNumberDraft(String(props.product.stock))
}

const close = () => {
  releaseUploadedImage()
  imagePreviewUrl.value = ''
  emit('close')
}

const confirmDelete = () => {
  if (props.mode !== 'delete' || !props.product) return

  emit('delete')
  close()
}

const submit = () => {
  if (isReadOnly.value || !canSubmit.value) return

  emit('save', {
    ...form.value,
    price: `$${Number(form.value.price).toFixed(2)}`,
    stock: Number(form.value.stock),
  })
  close()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.defaultPrevented) return

  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }

  if (event.key !== 'Tab' || !dialog.value) return

  const focusableElements = Array.from(dialog.value.querySelectorAll<HTMLElement>(
    'button:not(:disabled), input:not(:disabled), [role="combobox"]',
  ))
  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault()
    lastElement?.focus()
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault()
    firstElement?.focus()
  }
}

watch(
  () => [props.mode, props.product] as const,
  async () => {
    if (!props.open) return

    populateForm()
    await nextTick()
    if (props.mode === 'delete') {
      deleteCancelButton.value?.focus()
    } else if (props.mode === 'view') {
      closeButton.value?.focus()
    } else {
      dialog.value?.querySelector<HTMLInputElement>('input')?.focus()
    }
  },
)

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      populateForm()
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      previousBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', handleKeydown)
      await nextTick()
      if (props.mode === 'delete') {
        deleteCancelButton.value?.focus()
      } else {
        closeButton.value?.focus()
      }
      return
    }

    document.removeEventListener('keydown', handleKeydown)
    document.body.style.overflow = previousBodyOverflow
    previousFocus?.focus()
    previousFocus = null
  },
)

onBeforeUnmount(() => {
  releaseUploadedImage()
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = previousBodyOverflow
})
</script>

<template>
  <Teleport to="body">
    <Transition name="product-modal-transition">
      <div
        v-if="open"
        class="product-modal-backdrop"
        @click.self="close"
      >
        <section
          ref="dialog"
          class="product-modal"
          :class="{ 'product-modal-delete': mode === 'delete' }"
          :role="mode === 'delete' ? 'alertdialog' : 'dialog'"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          aria-describedby="product-modal-description"
        >
          <header class="product-modal-header">
            <div class="product-modal-heading">
              <span
                class="product-modal-icon"
                :class="{ 'product-modal-icon-danger': mode === 'delete' }"
                aria-hidden="true"
              >
                <i
                  class="bi"
                  :class="mode === 'view' ? 'bi-box-seam' : mode === 'delete' ? 'bi-trash3' : 'bi-pencil-square'"
                ></i>
              </span>
              <div>
                <h2 id="product-modal-title">{{ title }}</h2>
                <p id="product-modal-description">{{ description }}</p>
              </div>
            </div>
            <button
              ref="closeButton"
              type="button"
              class="product-modal-close"
              aria-label="Close dialog"
              @click="close"
            >
              <i class="bi bi-x-lg" aria-hidden="true"></i>
            </button>
          </header>

          <form v-if="!isReadOnly" class="product-modal-form" @submit.prevent="submit">
            <p v-if="validationMessage" class="product-form-validation-summary" role="status" aria-live="polite">
              <i class="bi bi-info-circle-fill" aria-hidden="true"></i>
              {{ validationMessage }}
            </p>
            <div class="product-form-grid">
              <div class="product-form-image-field">
                <ProductImage
                  class="product-form-image-preview"
                  :src="imagePreviewUrl"
                  :alt="form.name ? `${form.name} preview` : 'Default product image preview'"
                />
                <div class="product-form-image-content">
                  <label class="product-form-image-label" for="product-image-upload">Product photo</label>
                  <p class="product-form-image-description">Add a clear image to help identify this item in your catalog.</p>
                  <div class="product-form-image-input-wrap">
                    <input
                      id="product-image-upload"
                      class="product-form-image-input"
                      type="file"
                      accept="image/*"
                      aria-describedby="product-image-hint"
                      @change="handleImageChange"
                    />
                    <small id="product-image-hint" class="product-form-image-hint">
                      Up to 5 MB. Uploads preview here but aren’t saved in this demo.
                    </small>
                  </div>
                </div>
                <small v-if="imageUploadError" class="product-form-image-error" role="alert">
                  {{ imageUploadError }}
                </small>
              </div>
              <label class="product-form-field">
                <span>Product name <b aria-hidden="true">*</b></span>
                <input
                  v-model.trim="form.name"
                  type="text"
                  name="name"
                  autocomplete="off"
                  required
                  :aria-invalid="touched.name && Boolean(fieldErrors.name)"
                  :aria-describedby="touched.name && fieldErrors.name ? 'product-name-error' : undefined"
                  @blur="touched.name = true"
                />
                <small v-if="touched.name && fieldErrors.name" id="product-name-error" class="product-form-field-error" aria-live="polite">
                  {{ fieldErrors.name }}
                </small>
              </label>
              <label class="product-form-field">
                <span>SKU <b aria-hidden="true">*</b></span>
                <input
                  v-model.trim="form.sku"
                  type="text"
                  name="sku"
                  autocomplete="off"
                  required
                  :aria-invalid="touched.sku && Boolean(fieldErrors.sku)"
                  :aria-describedby="touched.sku && fieldErrors.sku ? 'product-sku-error' : undefined"
                  @blur="touched.sku = true"
                />
                <small v-if="touched.sku && fieldErrors.sku" id="product-sku-error" class="product-form-field-error" aria-live="polite">
                  {{ fieldErrors.sku }}
                </small>
              </label>
              <label class="product-form-field">
                <span>Category <b aria-hidden="true">*</b></span>
                <input
                  v-model.trim="form.category"
                  type="text"
                  name="category"
                  list="product-categories"
                  autocomplete="off"
                  required
                  :aria-invalid="touched.category && Boolean(fieldErrors.category)"
                  :aria-describedby="touched.category && fieldErrors.category ? 'product-category-error' : undefined"
                  @blur="touched.category = true"
                />
                <datalist id="product-categories">
                  <option v-for="category in categories" :key="category" :value="category"></option>
                </datalist>
                <small v-if="touched.category && fieldErrors.category" id="product-category-error" class="product-form-field-error" aria-live="polite">
                  {{ fieldErrors.category }}
                </small>
              </label>
              <label class="product-form-field">
                <span>Variant</span>
                <input v-model.trim="form.variant" type="text" name="variant" autocomplete="off" />
              </label>
              <label class="product-form-field">
                <span>Price <b aria-hidden="true">*</b></span>
                <span class="product-form-input-prefix" :class="{ 'product-form-input-invalid': touched.price && fieldErrors.price }">
                  <span aria-hidden="true">$</span>
                  <input
                    :value="priceDraft"
                    type="text"
                    inputmode="decimal"
                    name="price"
                    class="product-form-number-input"
                    required
                    :aria-invalid="touched.price && Boolean(fieldErrors.price)"
                    :aria-describedby="touched.price && fieldErrors.price ? 'product-price-error' : undefined"
                    @input="updateNumberDraft('price', $event)"
                    @blur="touched.price = true"
                  />
                </span>
                <small v-if="touched.price && fieldErrors.price" id="product-price-error" class="product-form-field-error" aria-live="polite">
                  {{ fieldErrors.price }}
                </small>
              </label>
              <label class="product-form-field">
                <span>Units in stock <b aria-hidden="true">*</b></span>
                <input
                  :value="stockDraft"
                  type="text"
                  inputmode="numeric"
                  name="stock"
                  class="product-form-number-input"
                  required
                  :aria-invalid="touched.stock && Boolean(fieldErrors.stock)"
                  :aria-describedby="touched.stock && fieldErrors.stock ? 'product-stock-error' : undefined"
                  @input="updateNumberDraft('stock', $event)"
                  @blur="touched.stock = true"
                />
                <small v-if="touched.stock && fieldErrors.stock" id="product-stock-error" class="product-form-field-error" aria-live="polite">
                  {{ fieldErrors.stock }}
                </small>
              </label>
              <label class="product-form-field">
                <span>Supplier</span>
                <input v-model.trim="form.supplier" type="text" name="supplier" autocomplete="organization" />
              </label>
              <div class="product-form-field">
                <span>Status</span>
                <DropdownSelect
                  v-model="form.status"
                  label="Product status"
                  :options="statusOptions"
                />
              </div>
            </div>
            <footer class="product-modal-footer">
              <button type="button" class="product-modal-button product-modal-button-secondary" @click="close">
                Cancel
              </button>
              <button
                type="submit"
                class="product-modal-button product-modal-button-primary"
                :disabled="!canSubmit"
              >
                <i class="bi bi-check2" aria-hidden="true"></i>
                {{ mode === 'add' ? 'Save product' : 'Save changes' }}
              </button>
            </footer>
          </form>

          <div v-else-if="mode === 'delete'" class="product-delete-confirmation">
            <p>
              Are you sure you want to delete
              <strong>{{ product?.name || 'this product' }}</strong>?
            </p>
            <div class="product-delete-notice">
              <i class="bi bi-info-circle-fill" aria-hidden="true"></i>
              <p>This demo does not persist changes. Confirming will show a success toast, but the sample product will remain in the catalog.</p>
            </div>
            <footer class="product-modal-footer">
              <button
                ref="deleteCancelButton"
                type="button"
                class="product-modal-button product-modal-button-secondary"
                @click="close"
              >
                Cancel
              </button>
              <button
                type="button"
                class="product-modal-button product-modal-button-danger"
                @click="confirmDelete"
              >
                <i class="bi bi-trash3" aria-hidden="true"></i>
                Confirm delete
              </button>
            </footer>
          </div>

          <div v-else class="product-modal-view">
            <div class="product-view-content">
              <div class="product-view-photo">
                <ProductImage
                  class="product-view-image"
                  :src="product?.imageUrl"
                  :alt="product?.name ? `${product.name} product photo` : 'Default product image'"
                />
              </div>
              <dl class="product-view-grid">
                <div>
                  <dt>Product name</dt>
                  <dd>{{ product?.name || '—' }}</dd>
                </div>
                <div>
                  <dt>SKU</dt>
                  <dd>{{ product?.sku || '—' }}</dd>
                </div>
                <div>
                  <dt>Category</dt>
                  <dd>{{ product?.category || '—' }}</dd>
                </div>
                <div>
                  <dt>Variant</dt>
                  <dd>{{ product?.variant || '—' }}</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>{{ product?.price || '—' }}</dd>
                </div>
                <div>
                  <dt>Units in stock</dt>
                  <dd>{{ product?.stock ?? '—' }}</dd>
                </div>
                <div>
                  <dt>Units sold</dt>
                  <dd>{{ product?.sold ?? '—' }}</dd>
                </div>
                <div>
                  <dt>Supplier</dt>
                  <dd>{{ product?.supplier || '—' }}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <span
                      class="product-view-status"
                      :class="product && `status-${product.status.toLowerCase().replaceAll(' ', '-')}`"
                    >
                      {{ product?.status || '—' }}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Last updated</dt>
                  <dd>{{ product?.updated || '—' }}</dd>
                </div>
              </dl>
            </div>
            <footer class="product-modal-footer">
              <button type="button" class="product-modal-button product-modal-button-secondary" @click="close">
                Close
              </button>
              <button type="button" class="product-modal-button product-modal-button-primary" @click="emit('edit')">
                <i class="bi bi-pencil" aria-hidden="true"></i>
                Edit product
              </button>
            </footer>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>
