import type { Metadata } from 'next'
import { PurchaseView } from '@/components/purchase/purchase-view'

export const metadata: Metadata = { title: '購入手続き | QA TEST STORE' }

export default function PurchasePage() {
  return <PurchaseView />
}
