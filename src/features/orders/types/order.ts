export type OrderStatus = 'Paid' | 'Pending' | 'Refunded'

export type Order = {
  id: string
  customer: string
  email: string
  avatarUrl: string
  product: string
  date: string
  amount: number
  paymentMethod: string
  status: OrderStatus
}
