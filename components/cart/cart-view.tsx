'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ShoppingBag, ShoppingCart } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { CartLine } from '@/components/cart-line'
import { PageSkeleton } from '@/components/page-skeleton'
import { useCheckoutCart } from '@/hooks/use-checkout-cart'
import { cartTotals } from '@/lib/cart-logic'
import { formatYen, itemKey } from '@/lib/shop-data'
import { readState, writeState } from '@/lib/shop-store'

export function CartView() {
  const router = useRouter()
  const { cart, stockView, ready, reconcileNow, increment, decrement, remove } = useCheckoutCart()

  if (!ready || !stockView) return <PageSkeleton />

  const { count, subtotal } = cartTotals(cart)
  const isEmpty = cart.length === 0

  function handlePurchase() {
    const result = reconcileNow()
    if (result.changed || result.cart.length === 0) return
    const fresh = readState()
    if (fresh.buyNow) writeState({ ...fresh, buyNow: null })
    router.push('/purchase')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">カート</h1>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <section aria-label="カート内の商品" className="rounded-lg border bg-card px-5">
          {isEmpty ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center" data-testid="cart-empty">
              <ShoppingCart className="size-10 text-muted-foreground" aria-hidden="true" />
              <p className="font-medium">カートに商品は入っていません</p>
            </div>
          ) : (
            <ul className="divide-y">
              {cart.map((item) => {
                const key = itemKey(item)
                return (
                  <CartLine
                    key={key}
                    item={item}
                    stock={stockView[item.productId][item.color]}
                    onIncrement={() => increment(key)}
                    onDecrement={() => decrement(key, { keepBadge: true })}
                    onRemove={() => remove(key)}
                  />
                )
              })}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-4 rounded-lg border bg-card p-5 lg:sticky lg:top-24">
          <p className="leading-relaxed" data-testid="cart-subtotal">
            小計（{count}個の商品）（税込）：
            <span className="text-xl font-bold tabular-nums">{formatYen(subtotal)}円</span>
          </p>
          <Button size="lg" className="h-11" onClick={handlePurchase} disabled={isEmpty} data-testid="cart-purchase">
            <ShoppingBag aria-hidden="true" />
            購入
          </Button>
        </aside>
      </div>
    </div>
  )
}
