'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingBag, ShoppingCart, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductVisual } from '@/components/product-visual'
import { QuantityStepper } from '@/components/quantity-stepper'
import { useNotice } from '@/components/notice-provider'
import {
  COLORS,
  colorLabel,
  formatYen,
  type CartItem,
  type ColorId,
  type ColorStock,
  type Product,
} from '@/lib/shop-data'
import { readState, writeState } from '@/lib/shop-store'
import { cn } from '@/lib/utils'

export function ProductCard({
  product,
  stock,
  cart,
}: {
  product: Product
  stock: ColorStock
  cart: CartItem[]
}) {
  const router = useRouter()
  const { notify } = useNotice()
  const [color, setColor] = useState<ColorId>('white')
  const [qty, setQty] = useState(1)

  const available = stock[color]
  const soldOut = available <= 0
  // QA sample bug #1: allows one more than the current stock (spec: max = available)
  const qtyLimit = available + 1
  const displayQty = soldOut ? 1 : Math.min(Math.max(qty, 1), qtyLimit)
  const inCart = cart.some((i) => i.productId === product.id && i.color === color)
  const label = `${product.name} / ${colorLabel(color)}`

  function freshAvailable() {
    const fresh = readState()
    return { fresh, freshStock: fresh.stock[product.id][color] }
  }

  function handleAddToCart() {
    const { fresh, freshStock } = freshAvailable()
    if (freshStock <= 0) {
      notify(`SOLD OUT：${label} は在庫切れです`, 'error')
      return
    }
    const addQty = Math.min(displayQty, freshStock)
    writeState({
      ...fresh,
      cart: [
        ...fresh.cart.filter((i) => !(i.productId === product.id && i.color === color)),
        { productId: product.id, color, qty: addQty },
      ],
    })
    notify(`${label} を${addQty}個カートに追加しました`, 'success')
  }

  function handleRemoveFromCart() {
    const fresh = readState()
    writeState({
      ...fresh,
      cart: fresh.cart.filter((i) => !(i.productId === product.id && i.color === color)),
    })
    notify(`${label} をカートから削除しました`, 'info')
  }

  function handlePurchase() {
    const { fresh, freshStock } = freshAvailable()
    if (freshStock <= 0) {
      notify(`SOLD OUT：${label} は在庫切れです`, 'error')
      return
    }
    const nextQty = Math.min(displayQty, freshStock)
    if (displayQty > freshStock) {
      notify(`在庫数の上限により、${label} の数量を${nextQty}個にしました`, 'info')
    }
    writeState({ ...fresh, buyNow: { productId: product.id, color, qty: nextQty } })
    router.push('/purchase')
  }

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="flex flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <ProductVisual productId={product.id} color={color} soldOut={soldOut} />

      <div className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted-foreground">{product.id}</span>
        <h2 className="font-semibold leading-snug text-pretty">{product.name}</h2>
        <p className="flex items-baseline gap-1">
          <span className="text-xl font-bold tabular-nums">{formatYen(product.price)}円</span>
          <span className="text-xs text-muted-foreground">（税込）</span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">カラー</span>
          <select
            value={color}
            onChange={(e) => setColor(e.target.value as ColorId)}
            data-testid="color-select"
            className="h-8 rounded-md border bg-background px-2 text-sm"
          >
            {COLORS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-muted-foreground">
          在庫数{' '}
          <span
            data-testid="stock-count"
            className={cn('font-mono font-semibold tabular-nums', soldOut ? 'text-destructive' : 'text-foreground')}
          >
            {available}
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">購入数</span>
        <QuantityStepper
          label={label}
          value={displayQty}
          onDecrement={() => setQty(Math.max(1, displayQty - 1))}
          onIncrement={() => setQty(Math.min(qtyLimit, displayQty + 1))}
          decrementDisabled={soldOut || inCart || displayQty <= 1}
          incrementDisabled={soldOut || inCart || displayQty >= qtyLimit}
        />
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2">
        {inCart ? (
          <Button variant="outline" size="lg" onClick={handleRemoveFromCart} data-testid="remove-from-cart">
            <Trash2 aria-hidden="true" />
            カートから削除
          </Button>
        ) : (
          <Button
            variant="outline"
            size="lg"
            onClick={handleAddToCart}
            disabled={soldOut}
            data-testid="add-to-cart"
          >
            <ShoppingCart aria-hidden="true" />
            カートに追加
          </Button>
        )}
        <Button size="lg" onClick={handlePurchase} disabled={soldOut} data-testid="buy-now">
          <ShoppingBag aria-hidden="true" />
          購入
        </Button>
      </div>
    </article>
  )
}