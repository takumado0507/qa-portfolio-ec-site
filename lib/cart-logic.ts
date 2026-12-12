import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  getProduct,
  itemLabel,
  type CartItem,
  type Stock,
} from './shop-data'

export type CartAdjustment = { item: CartItem; from: number; to: number }

export type ReconcileResult = {
  cart: CartItem[]
  removed: CartItem[]
  adjusted: CartAdjustment[]
  changed: boolean
}

export function reconcileCart(cart: CartItem[], stock: Stock): ReconcileResult {
  const removed: CartItem[] = []
  const adjusted: CartAdjustment[] = []
  const next: CartItem[] = []

  for (const item of cart) {
    const available = stock[item.productId]?.[item.color] ?? 0
    if (available <= 0) {
      removed.push(item)
      continue
    }
    if (item.qty > available) {
      adjusted.push({ item, from: item.qty, to: available })
      next.push({ ...item, qty: available })
      continue
    }
    next.push(item)
  }

  return {
    cart: next,
    removed,
    adjusted,
    changed: removed.length > 0 || adjusted.length > 0,
  }
}

export function reconcileMessages(result: ReconcileResult): string[] {
  return [
    ...result.removed.map(
      (item) => `SOLD OUT（在庫切れのため削除されました）：${itemLabel(item)}`,
    ),
    ...result.adjusted.map(
      (a) =>
        `在庫数が購入数を下回ったため、${itemLabel(a.item)} の数量を${a.from}個から${a.to}個（在庫数上限）に変更しました`,
    ),
  ]
}

export function cartTotals(cart: CartItem[]) {
  let count = 0
  let subtotal = 0
  for (const item of cart) {
    const product = getProduct(item.productId)
    if (!product) continue
    count += item.qty
    subtotal += product.price * item.qty
  }
  return { count, subtotal }
}

export function calcShipping(subtotal: number, usedPoints: number) {
  const afterPoints = subtotal - usedPoints
  // QA sample bug #3: judges by the pre-point subtotal (spec: subtotal - usedPoints)
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  return { afterPoints, shipping, total: afterPoints + shipping }
}
