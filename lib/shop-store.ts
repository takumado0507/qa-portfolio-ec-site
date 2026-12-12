'use client'

import { useSyncExternalStore } from 'react'
import {
  COLORS,
  INITIAL_POINTS,
  INITIAL_STOCK,
  PRODUCTS,
  type CartItem,
  type ColorId,
  type ShopState,
  type Stock,
} from './shop-data'

const STORAGE_KEY = 'qa-ec-shop-v1'

let cachedRaw: string | null = null
let cachedState: ShopState | null = null
const listeners = new Set<() => void>()

function createInitialState(): ShopState {
  return {
    stock: structuredClone(INITIAL_STOCK),
    cart: [],
    points: INITIAL_POINTS,
    buyNow: null,
  }
}

function toNonNegativeInt(value: unknown, fallback: number): number {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback
}

function normalize(input: unknown): ShopState {
  const base = createInitialState()
  if (!input || typeof input !== 'object') return base
  const data = input as Partial<ShopState>

  const stock: Stock = {}
  for (const product of PRODUCTS) {
    const source = data.stock?.[product.id]
    stock[product.id] = {
      white: toNonNegativeInt(source?.white, base.stock[product.id].white),
      black: toNonNegativeInt(source?.black, base.stock[product.id].black),
      gray: toNonNegativeInt(source?.gray, base.stock[product.id].gray),
    }
  }

  const validColors = new Set<ColorId>(COLORS.map((c) => c.id))
  const isValidItem = (item: CartItem | null | undefined): item is CartItem =>
    !!item &&
    stock[item.productId] !== undefined &&
    validColors.has(item.color) &&
    toNonNegativeInt(item.qty, 0) > 0
  const toItem = (item: CartItem): CartItem => ({
    productId: item.productId,
    color: item.color,
    qty: toNonNegativeInt(item.qty, 1),
  })

  const cart: CartItem[] = Array.isArray(data.cart) ? data.cart.filter(isValidItem).map(toItem) : []

  return {
    stock,
    cart,
    points: toNonNegativeInt(data.points, INITIAL_POINTS),
    buyNow: isValidItem(data.buyNow) ? toItem(data.buyNow) : null,
  }
}

function emit() {
  for (const listener of listeners) listener()
}

export function readState(): ShopState {
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (raw !== null && raw === cachedRaw && cachedState) return cachedState

  if (raw === null) {
    const initial = createInitialState()
    const nextRaw = JSON.stringify(initial)
    window.localStorage.setItem(STORAGE_KEY, nextRaw)
    cachedRaw = nextRaw
    cachedState = initial
    return initial
  }

  try {
    cachedState = normalize(JSON.parse(raw))
    cachedRaw = raw
  } catch {
    const initial = createInitialState()
    const nextRaw = JSON.stringify(initial)
    window.localStorage.setItem(STORAGE_KEY, nextRaw)
    cachedRaw = nextRaw
    cachedState = initial
  }
  return cachedState
}

export function writeState(next: ShopState) {
  const raw = JSON.stringify(next)
  window.localStorage.setItem(STORAGE_KEY, raw)
  cachedRaw = raw
  cachedState = next
  emit()
}

export function updateState(updater: (state: ShopState) => ShopState) {
  writeState(updater(readState()))
}

// QA sample bug #2: header badge keeps counting items removed via [－] on the cart page until reload.
let staleBadgeCount = 0

export function getStaleBadgeCount() {
  return staleBadgeCount
}

export function addStaleBadgeCount(qty: number) {
  staleBadgeCount += qty
}

export function clearStaleBadgeCount() {
  staleBadgeCount = 0
}

export function resetState() {
  staleBadgeCount = 0
  writeState(createInitialState())
}

export function resetStockOnly() {
  updateState((s) => ({ ...s, stock: structuredClone(INITIAL_STOCK) }))
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useShopState(): ShopState | null {
  return useSyncExternalStore(subscribe, readState, () => null)
}
