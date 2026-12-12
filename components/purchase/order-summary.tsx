'use client'

import { CircleCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FREE_SHIPPING_THRESHOLD, formatYen } from '@/lib/shop-data'

export function OrderSummary({
  count,
  subtotal,
  points,
  usedPoints,
  maxPoints,
  shipping,
  afterPoints,
  total,
  onPointsChange,
  canOrder,
  onOrder,
  disabledReason,
}: {
  count: number
  subtotal: number
  points: number
  usedPoints: number
  maxPoints: number
  shipping: number
  afterPoints: number
  total: number
  onPointsChange: (value: number) => void
  canOrder: boolean
  onOrder: () => void
  disabledReason: string | null
}) {
  return (
    <aside className="flex flex-col gap-5 rounded-lg border bg-card p-5 lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold">ご注文内容</h2>

      <div className="flex flex-col gap-2">
        <label htmlFor="use-points" className="text-sm font-medium">
          ポイント利用
        </label>
        <div className="flex items-center gap-2">
          <input
            id="use-points"
            type="text"
            inputMode="numeric"
            value={String(usedPoints)}
            onChange={(e) => {
              const digits = e.target.value.replace(/[^0-9]/g, '')
              const n = digits === '' ? 0 : Number.parseInt(digits, 10)
              onPointsChange(Math.min(n, maxPoints))
            }}
            aria-describedby="use-points-hint"
            data-testid="use-points"
            className="h-10 w-full rounded-md border bg-background px-3 text-right font-mono text-sm tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <span className="text-sm">pt</span>
          <Button variant="outline" size="lg" onClick={() => onPointsChange(maxPoints)} data-testid="use-all-points">
            全て使う
          </Button>
        </div>
        <p id="use-points-hint" className="text-xs text-muted-foreground">
          保有 {formatYen(points)}pt ／ 利用上限 {formatYen(maxPoints)}pt（1pt = 1円）
        </p>
      </div>

      <dl className="flex flex-col gap-2 border-t pt-4 text-sm">
        <Row label="合計点数" value={`${count}点`} testId="summary-count" />
        <Row label="商品小計（税込）" value={`${formatYen(subtotal)}円`} testId="summary-subtotal" />
        <Row label="利用ポイント" value={`-${formatYen(usedPoints)}pt`} testId="summary-points" />
        <Row
          label="送料"
          value={shipping === 0 ? '送料無料' : `送料${formatYen(shipping)}円`}
          testId="summary-shipping"
          emphasize={shipping === 0}
        />
        {shipping > 0 && (
          <p className="text-xs text-muted-foreground">
            ポイント利用後の金額が{formatYen(FREE_SHIPPING_THRESHOLD)}円以上で送料無料（あと
            {formatYen(FREE_SHIPPING_THRESHOLD - afterPoints)}円）
          </p>
        )}
      </dl>

      <div className="flex items-baseline justify-between border-t pt-4">
        <span className="font-semibold">最終請求額（税込）</span>
        <span className="text-2xl font-bold tabular-nums" data-testid="summary-total">
          {formatYen(total)}円
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <Button size="lg" className="h-11" onClick={onOrder} disabled={!canOrder} data-testid="order-confirm">
          <CircleCheck aria-hidden="true" />
          注文を確定する
        </Button>
        {disabledReason && <p className="text-xs text-muted-foreground">{disabledReason}</p>}
      </div>
    </aside>
  )
}

function Row({
  label,
  value,
  testId,
  emphasize,
}: {
  label: string
  value: string
  testId: string
  emphasize?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd data-testid={testId} className={emphasize ? 'font-semibold text-primary' : 'font-medium tabular-nums'}>
        {value}
      </dd>
    </div>
  )
}
