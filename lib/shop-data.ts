export type ColorId = 'white' | 'black' | 'gray'

export const COLORS: { id: ColorId; label: string }[] = [
  { id: 'white', label: 'ホワイト' },
  { id: 'black', label: 'ブラック' },
  { id: 'gray', label: 'グレー' },
]

export type Product = {
  id: string
  name: string
  price: number
}

export const PRODUCTS: Product[] = [
  { id: 'ITEM-001', name: '通常商品A（在庫十分）', price: 1000 },
  { id: 'ITEM-002', name: '在庫少数商品B（上限テスト用）', price: 2500 },
  { id: 'ITEM-003', name: '在庫切れ商品C（カラーホワイトのみSOLD OUT用）', price: 3000 },
  { id: 'ITEM-004', name: '在庫切れ商品D（全カラーSOLD OUT用）', price: 3000 },
  { id: 'ITEM-005', name: '高額商品E（送料無料境界用）', price: 10000 },
  { id: 'ITEM-006', name: '端数商品F（送料・ポイント境界用）', price: 9999 },
]

export type ColorStock = Record<ColorId, number>
export type Stock = Record<string, ColorStock>

export const INITIAL_STOCK: Stock = {
  'ITEM-001': { white: 100, black: 100, gray: 100 },
  'ITEM-002': { white: 3, black: 3, gray: 3 },
  'ITEM-003': { white: 0, black: 5, gray: 5 },
  'ITEM-004': { white: 0, black: 0, gray: 0 },
  'ITEM-005': { white: 10, black: 10, gray: 10 },
  'ITEM-006': { white: 10, black: 10, gray: 10 },
}

export const INITIAL_POINTS = 5000

export const FREE_SHIPPING_THRESHOLD = 10000
export const SHIPPING_FEE = 500

export type CartItem = {
  productId: string
  color: ColorId
  qty: number
}

export type ShopState = {
  stock: Stock
  cart: CartItem[]
  points: number
  buyNow: CartItem | null
}

const productMap = new Map(PRODUCTS.map((p) => [p.id, p]))

export function getProduct(id: string): Product | undefined {
  return productMap.get(id)
}

export function colorLabel(color: ColorId): string {
  return COLORS.find((c) => c.id === color)?.label ?? color
}

export function itemKey(item: { productId: string; color: ColorId }): string {
  return `${item.productId}:${item.color}`
}

export function formatYen(value: number): string {
  return value.toLocaleString('ja-JP')
}

export function itemLabel(item: { productId: string; color: ColorId }): string {
  const product = getProduct(item.productId)
  return `${product?.name ?? item.productId} / ${colorLabel(item.color)}`
}
