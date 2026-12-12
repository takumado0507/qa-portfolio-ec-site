import type { Metadata } from 'next'
import { CartView } from '@/components/cart/cart-view'

export const metadata: Metadata = { title: 'カート | QA TEST STORE' }

export default function CartPage() {
  return <CartView />
}
