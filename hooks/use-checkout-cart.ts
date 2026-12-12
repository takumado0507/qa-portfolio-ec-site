'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useNotice } from '@/components/notice-provider'
import { reconcileCart, reconcileMessages } from '@/lib/cart-logic'
import { itemKey, type CartItem, type ShopState, type Stock } from '@/lib/shop-data'
import { addStaleBadgeCount, readState, writeState, useShopState } from '@/lib/shop-store'

/** `cart`: all cart items. `buyNow`: only the single item sent from a product card's [購入] button. */
export type CheckoutMode = 'cart' | 'buyNow'

function getItems(state: ShopState, mode: CheckoutMode): CartItem[] {
  if (mode === 'buyNow') return state.buyNow ? [state.buyNow] : []
  return state.cart
}

function withItems(state: ShopState, mode: CheckoutMode, items: CartItem[]): ShopState {
  if (mode === 'buyNow') return { ...state, buyNow: items[0] ?? null }
  return { ...state, cart: items }
}

/**
 * Cart/purchase pages show a stock snapshot taken at load and after each operation,
 * so stock changes made elsewhere are only detected on operation or reload (as the spec requires).
 *
 * `auto` resolves once on mount: buy-now data present → `buyNow`, otherwise `cart`.
 * The mode stays fixed afterwards so the page never silently switches to the cart contents.
 */
export function useCheckoutCart(source: CheckoutMode | 'auto' = 'cart') {
  const state = useShopState()
  const { notify } = useNotice()
  const [stockView, setStockView] = useState<Stock | null>(null)
  const [mode, setMode] = useState<CheckoutMode | null>(source === 'auto' ? null : source)
  const modeRef = useRef<CheckoutMode>(source === 'auto' ? 'cart' : source)
  const initialized = useRef(false)

  const reconcileNow = useCallback(() => {
    const currentMode = modeRef.current
    const fresh = readState()
    const result = reconcileCart(getItems(fresh, currentMode), fresh.stock)
    if (result.changed) {
      writeState(withItems(fresh, currentMode, result.cart))
      for (const message of reconcileMessages(result)) notify(message, 'error')
    }
    setStockView(fresh.stock)
    return { ...result, stock: fresh.stock }
  }, [notify])

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    if (source === 'auto') {
      const resolved: CheckoutMode = readState().buyNow ? 'buyNow' : 'cart'
      modeRef.current = resolved
      setMode(resolved)
    }
    reconcileNow()
  }, [reconcileNow, source])

  const remove = useCallback((key: string) => {
    const currentMode = modeRef.current
    const fresh = readState()
    writeState(withItems(fresh, currentMode, getItems(fresh, currentMode).filter((i) => itemKey(i) !== key)))
  }, [])

  const changeQty = useCallback(
    (key: string, delta: 1 | -1) => {
      const result = reconcileNow()
      const item = result.cart.find((i) => itemKey(i) === key)
      if (!item) return
      if (result.adjusted.some((a) => itemKey(a.item) === key)) return
      const available = result.stock[item.productId][item.color]
      const nextQty = item.qty + delta
      if (nextQty < 1 || nextQty > available) return
      writeState(
        withItems(
          readState(),
          modeRef.current,
          result.cart.map((i) => (itemKey(i) === key ? { ...i, qty: nextQty } : i)),
        ),
      )
    },
    [reconcileNow],
  )

  const increment = useCallback((key: string) => changeQty(key, 1), [changeQty])

  const decrement = useCallback(
    (key: string, options?: { keepBadge?: boolean }) => {
      const current = getItems(readState(), modeRef.current).find((i) => itemKey(i) === key)
      if (!current) return
      if (current.qty <= 1) {
        if (options?.keepBadge) addStaleBadgeCount(current.qty)
        remove(key)
        return
      }
      changeQty(key, -1)
    },
    [changeQty, remove],
  )

  return {
    state,
    mode,
    cart: state && mode ? getItems(state, mode) : [],
    stockView,
    ready: state !== null && stockView !== null && mode !== null,
    reconcileNow,
    increment,
    decrement,
    remove,
  }
}
