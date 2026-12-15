export type ProductStatus = 'Active' | 'Low stock' | 'Out of stock' | 'Draft'

export type Product = {
  name: string
  sku: string
  category: string
  variant: string
  price: string
  stock: number
  sold: number
  supplier: string
  updated: string
  status: ProductStatus
  imageUrl: string
}

export type ProductFormMode = 'add' | 'view' | 'edit' | 'delete'

export type ProductFormValues = Pick<
  Product,
  'name' | 'sku' | 'category' | 'variant' | 'price' | 'stock' | 'supplier' | 'status'
>
