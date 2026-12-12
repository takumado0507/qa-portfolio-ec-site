import type { Metadata } from 'next'
import { ProductList } from '@/components/products/product-list'

export const metadata: Metadata = { title: '商品一覧 | QA TEST STORE' }

export default function ProductsPage() {
  return <ProductList />
}
