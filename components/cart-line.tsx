import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductVisual } from '@/components/product-visual'
import { QuantityStepper } from '@/components/quantity-stepper'
import { colorLabel, formatYen, getProduct, type CartItem } from '@/lib/shop-data'

export function CartLine({
  item,
  stock,
  onIncrement,
  onDecrement,
  onRemove,
}: {
  item: CartItem
  stock: number
  onIncrement: () => void
  onDecrement: () => void
  onRemove?: () => void
}) {
  const product = getProduct(item.productId)
  if (!product) return null

  return (
    <li
      data-testid={`cart-line-${item.productId}-${item.color}`}
      className="flex items-center gap-4 py-4"
    >
      <ProductVisual productId={item.productId} color={item.color} size="sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-mono text-xs text-muted-foreground">{product.id}</span>
        <p className="font-medium leading-snug text-pretty">{product.name}</p>
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <div className="flex gap-1">
            <dt>カラー:</dt>
            <dd className="text-foreground">{colorLabel(item.color)}</dd>
          </div>
          <div className="flex gap-1">
            <dt>単価（税込）:</dt>
            <dd className="text-foreground tabular-nums">{formatYen(product.price)}円</dd>
          </div>
          <div className="flex gap-1">
            <dt>現在庫数:</dt>
            <dd className="font-mono text-foreground tabular-nums" data-testid="line-stock">
              {stock}
            </dd>
          </div>
        </dl>
      </div>
      <div className="flex flex-col items-end gap-2">
        <QuantityStepper
          label={product.name}
          value={item.qty}
          onDecrement={onDecrement}
          onIncrement={onIncrement}
          incrementDisabled={item.qty >= stock}
        />
        <p className="text-sm font-semibold tabular-nums">
          {formatYen(product.price * item.qty)}円
        </p>
        {onRemove && (
          <Button variant="ghost" size="sm" onClick={onRemove} data-testid="line-remove">
            <Trash2 aria-hidden="true" />
            カートから削除
          </Button>
        )}
      </div>
    </li>
  )
}
