import Link from 'next/link'
import { CircleCheck } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { colorLabel, formatYen, getProduct, type CartItem } from '@/lib/shop-data'
import type { CustomerInfo } from '@/lib/validation'

export type CompletedOrder = {
  items: CartItem[]
  subtotal: number
  usedPoints: number
  shipping: number
  total: number
  payment: string
  customer: CustomerInfo
  remainingPoints: number
}

export function OrderComplete({ order }: { order: CompletedOrder }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6" data-testid="order-complete">
      <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center">
        <CircleCheck className="size-12 text-primary" aria-hidden="true" />
        <h1 className="text-2xl font-bold">注文が確定しました</h1>
        <p className="text-sm text-muted-foreground">
          {order.customer.name} 様、ご注文ありがとうございます。確認メールを {order.customer.email} に送信しました（テスト用表示）。
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-sm">
        <h2 className="font-semibold">注文明細</h2>
        <ul className="flex flex-col gap-1">
          {order.items.map((item) => {
            const product = getProduct(item.productId)
            return (
              <li key={`${item.productId}:${item.color}`} className="flex justify-between gap-4">
                <span>
                  {product?.name} / {colorLabel(item.color)} × {item.qty}
                </span>
                <span className="tabular-nums">{formatYen((product?.price ?? 0) * item.qty)}円</span>
              </li>
            )
          })}
        </ul>
        <dl className="flex flex-col gap-1 border-t pt-3">
          <SummaryRow label="商品小計（税込）" value={`${formatYen(order.subtotal)}円`} />
          <SummaryRow label="利用ポイント" value={`-${formatYen(order.usedPoints)}pt`} />
          <SummaryRow label="送料" value={order.shipping === 0 ? '送料無料' : `送料${formatYen(order.shipping)}円`} />
          <SummaryRow label="お支払い方法" value={order.payment} />
          <SummaryRow label="最終請求額（税込）" value={`${formatYen(order.total)}円`} strong />
          <SummaryRow label="残り保有ポイント" value={`${formatYen(order.remainingPoints)}pt`} />
        </dl>
      </section>

      <Link href="/products" className={buttonVariants({ size: 'lg', className: 'h-11 self-center px-6' })}>
        商品一覧へ戻る
      </Link>
    </div>
  )
}

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={strong ? 'font-bold tabular-nums' : 'tabular-nums'}>{value}</dd>
    </div>
  )
}
