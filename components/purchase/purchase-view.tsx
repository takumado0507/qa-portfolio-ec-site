'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CircleCheck } from 'lucide-react'
import { CartLine } from '@/components/cart-line'
import { PageSkeleton } from '@/components/page-skeleton'
import { useNotice } from '@/components/notice-provider'
import { CustomerForm } from './customer-form'
import { OrderSummary } from './order-summary'
import { useCheckoutCart } from '@/hooks/use-checkout-cart'
import { calcShipping, cartTotals } from '@/lib/cart-logic'
import { itemKey } from '@/lib/shop-data'
import { clearStaleBadgeCount, readState, writeState } from '@/lib/shop-store'
import { validateCustomer, type CustomerErrors, type CustomerInfo } from '@/lib/validation'
import { cn } from '@/lib/utils'

const PAYMENT_METHODS = [
  { id: 'cod', label: '代金引換' },
  { id: 'card', label: 'クレジットカード' },
] as const

type PaymentId = (typeof PAYMENT_METHODS)[number]['id']

const EMPTY_CUSTOMER: CustomerInfo = { name: '', postal: '', address: '', phone: '', email: '' }

export function PurchaseView() {
  const router = useRouter()
  const { notify } = useNotice()
  const { state, mode, cart, stockView, ready, reconcileNow, increment, decrement } =
    useCheckoutCart('auto')

  const [customer, setCustomer] = useState<CustomerInfo>(EMPTY_CUSTOMER)
  const [errors, setErrors] = useState<CustomerErrors>({})
  const [confirmed, setConfirmed] = useState(false)
  const [payment, setPayment] = useState<PaymentId | null>(null)
  const [pointsInput, setPointsInput] = useState(0)
  const [ordered, setOrdered] = useState(false)
  const redirected = useRef(false)

  useEffect(() => {
    if (!ready || ordered || redirected.current) return
    if (cart.length === 0) {
      redirected.current = true
      notify('在庫切れにより購入できる商品がありません', 'error')
      router.replace('/products')
    }
  }, [ready, ordered, cart.length, notify, router])

  if (!ready || !stockView || !state || (cart.length === 0 && !ordered)) return <PageSkeleton />

  const hasItems = cart.length > 0
  const { count, subtotal } = cartTotals(cart)
  const maxPoints = Math.min(state.points, subtotal)
  const usedPoints = Math.min(pointsInput, maxPoints)
  const calculated = calcShipping(subtotal, usedPoints)
  const afterPoints = calculated.afterPoints
  const shipping = hasItems ? calculated.shipping : 0
  const total = hasItems ? calculated.total : 0

  const canOrder = hasItems && confirmed && payment !== null
  const disabledReason = !hasItems
    ? '購入対象の商品がありません'
    : !confirmed
      ? 'お客様情報を確定してください'
      : payment === null
        ? '支払い方法を選択してください'
        : null

  function handleConfirmCustomer() {
    const nextErrors = validateCustomer(customer)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      notify('入力内容に誤りがあります。各項目をご確認ください', 'error')
      return
    }
    setConfirmed(true)
    notify('お客様情報を確定しました', 'success')
  }

  function handleOrder() {
    if (!canOrder || payment === null) return
    const result = reconcileNow()
    if (result.changed || result.cart.length === 0) return

    const fresh = readState()
    const totals = cartTotals(result.cart)
    const freshMax = Math.min(fresh.points, totals.subtotal)
    if (usedPoints > freshMax) {
      setPointsInput(freshMax)
      notify(`保有ポイントが変動したため、利用ポイントを${freshMax}ptに補正しました。内容をご確認ください`, 'error')
      return
    }

    const nextStock = structuredClone(fresh.stock)
    for (const item of result.cart) {
      nextStock[item.productId][item.color] -= item.qty
    }

    setOrdered(true)
    setPointsInput(0)
    const nextPoints = fresh.points - usedPoints
    if (mode === 'buyNow') {
      writeState({ ...fresh, stock: nextStock, points: nextPoints, buyNow: null })
    } else {
      clearStaleBadgeCount()
      writeState({ ...fresh, stock: nextStock, cart: [], points: nextPoints })
    }
    notify('注文が確定しました', 'success')
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">購入手続き</h1>

      {ordered && (
        <div
          role="status"
          data-testid="order-complete-message"
          className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-5 py-4 text-base font-semibold text-primary"
        >
          <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
          注文が確定しました
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-6">
          <section aria-labelledby="items-heading" className="rounded-lg border bg-card px-5 pt-5">
            <h2 id="items-heading" className="text-lg font-semibold">
              商品明細
            </h2>
            {!hasItems && (
              <p className="py-6 text-sm text-muted-foreground">注文済みのため、購入手続き中の商品はありません</p>
            )}
            <ul className="divide-y">
              {cart.map((item) => {
                const key = itemKey(item)
                return (
                  <CartLine
                    key={key}
                    item={item}
                    stock={stockView[item.productId][item.color]}
                    onIncrement={() => increment(key)}
                    onDecrement={() => decrement(key)}
                  />
                )
              })}
            </ul>
          </section>

          <CustomerForm
            values={customer}
            errors={errors}
            confirmed={confirmed}
            onChange={(key, value) => setCustomer((c) => ({ ...c, [key]: value }))}
            onConfirm={handleConfirmCustomer}
            onEdit={() => setConfirmed(false)}
          />

          <fieldset className="flex flex-col gap-3 rounded-lg border bg-card p-5">
            <legend className="sr-only">支払い方法</legend>
            <p className="flex items-center gap-2 text-lg font-semibold" aria-hidden="true">
              支払い方法
              <span className="rounded-sm bg-destructive/10 px-1.5 text-xs font-normal text-destructive">必須</span>
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-md border p-4 text-sm font-medium transition-colors hover:bg-muted',
                    payment === method.id && 'border-primary bg-primary/5',
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={payment === method.id}
                    onChange={() => setPayment(method.id)}
                    data-testid={`payment-${method.id}`}
                    className="size-4 accent-primary"
                  />
                  {method.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <OrderSummary
          count={count}
          subtotal={subtotal}
          points={state.points}
          usedPoints={usedPoints}
          maxPoints={maxPoints}
          shipping={shipping}
          afterPoints={afterPoints}
          total={total}
          onPointsChange={setPointsInput}
          canOrder={canOrder}
          onOrder={handleOrder}
          disabledReason={disabledReason}
        />
      </div>
    </div>
  )
}
