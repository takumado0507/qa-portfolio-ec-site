'use client'

import { useState } from 'react'
import { ChevronUp, RefreshCw, RotateCcw, Wrench } from 'lucide-react'
import { COLORS, PRODUCTS, colorLabel, formatYen, type ColorId } from '@/lib/shop-data'
import { resetState, resetStockOnly, updateState, useShopState } from '@/lib/shop-store'
import { cn } from '@/lib/utils'

const qaButton =
  'inline-flex h-7 items-center justify-center gap-1.5 rounded-md border border-panel-border bg-panel-muted px-2.5 text-xs font-medium text-panel-foreground transition-colors hover:border-qa hover:text-qa disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5'

export function QaDebugPanel() {
  const state = useShopState()
  const [open, setOpen] = useState(false)
  const [pointsDraft, setPointsDraft] = useState('')

  function setStock(productId: string, color: ColorId, value: number) {
    updateState((s) => ({
      ...s,
      stock: { ...s.stock, [productId]: { ...s.stock[productId], [color]: Math.max(0, Math.floor(value)) } },
    }))
  }

  function setPoints(value: number) {
    updateState((s) => ({ ...s, points: Math.max(0, Math.floor(value)) }))
    setPointsDraft('')
  }

  const cartCount = state?.cart.reduce((sum, i) => sum + i.qty, 0) ?? 0

  return (
    <section
      aria-label="QAテスト用ツール"
      data-testid="qa-panel"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-qa bg-panel font-mono text-panel-foreground shadow-2xl"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="qa-panel-body"
        data-testid="qa-panel-toggle"
        className="flex h-11 w-full items-center justify-between gap-4 px-6 text-left text-sm"
      >
        <span className="flex items-center gap-2 font-semibold text-qa">
          <Wrench className="size-4" aria-hidden="true" />
          QAテスト用ツール
        </span>
        <span className="flex items-center gap-6 text-xs text-panel-subtle">
          <span>
            points: <span className="text-panel-foreground">{state ? formatYen(state.points) : '—'}</span>
          </span>
          <span>
            cart: <span className="text-panel-foreground">{cartCount}</span>
          </span>
          <span className="flex items-center gap-1">
            {open ? '閉じる' : '開く'}
            <ChevronUp className={cn('size-4 transition-transform', !open && 'rotate-180')} aria-hidden="true" />
          </span>
        </span>
      </button>

      {open && state && (
        <div id="qa-panel-body" className="max-h-[60vh] overflow-y-auto border-t border-panel-border px-6 py-5">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[1fr_18rem]">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-sm font-semibold">在庫数の変更</h3>
                <button type="button" className={qaButton} onClick={resetStockOnly} data-testid="qa-reset-stock">
                  <RotateCcw aria-hidden="true" />
                  在庫のみ初期値に戻す
                </button>
              </div>
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="text-left text-panel-subtle">
                    <th scope="col" className="py-1.5 pr-3 font-normal">商品</th>
                    {COLORS.map((c) => (
                      <th key={c.id} scope="col" className="px-2 py-1.5 font-normal">
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PRODUCTS.map((p) => (
                    <tr key={p.id} className="border-t border-panel-border">
                      <th scope="row" className="py-2 pr-3 text-left font-normal">
                        <span className="text-qa">{p.id}</span>
                        <span className="ml-2 font-sans text-panel-subtle">{p.name}</span>
                      </th>
                      {COLORS.map((c) => {
                        const value = state.stock[p.id][c.id]
                        return (
                          <td key={c.id} className="px-2 py-2">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={0}
                                value={value}
                                onChange={(e) => setStock(p.id, c.id, Number(e.target.value) || 0)}
                                aria-label={`${p.id} ${c.label}の在庫数`}
                                data-testid={`qa-stock-${p.id}-${c.id}`}
                                className={cn(
                                  'h-7 w-14 rounded-md border border-panel-border bg-panel-muted px-1.5 text-right tabular-nums outline-none focus:border-qa',
                                  value === 0 && 'text-destructive',
                                )}
                              />
                              <button
                                type="button"
                                className={qaButton}
                                onClick={() => setStock(p.id, c.id, 0)}
                                aria-label={`${p.id} ${c.label}の在庫を0にする`}
                              >
                                0
                              </button>
                              <button
                                type="button"
                                className={qaButton}
                                onClick={() => setStock(p.id, c.id, 1)}
                                aria-label={`${p.id} ${c.label}の在庫を1にする`}
                              >
                                1
                              </button>
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="font-sans text-xs leading-relaxed text-panel-subtle">
                ※ 商品一覧には即時反映されます。カート・購入ページでは在庫変動を「操作時」または「リロード時」に検知します（SOLD OUT自動削除・上限自動補正のテスト用）。
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">保有ポイント</h3>
                <p className="text-xs text-panel-subtle">
                  現在: <span className="text-panel-foreground">{formatYen(state.points)}pt</span>
                </p>
                <form
                  className="flex gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (pointsDraft === '') return
                    setPoints(Number(pointsDraft))
                  }}
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    value={pointsDraft}
                    onChange={(e) => setPointsDraft(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="例: 10000"
                    aria-label="保有ポイント数"
                    data-testid="qa-points-input"
                    className="h-7 w-full rounded-md border border-panel-border bg-panel-muted px-2 text-right text-xs tabular-nums outline-none focus:border-qa"
                  />
                  <button type="submit" className={qaButton} disabled={pointsDraft === ''} data-testid="qa-points-apply">
                    設定
                  </button>
                </form>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 1, 5000, 9999, 100000].map((n) => (
                    <button key={n} type="button" className={qaButton} onClick={() => setPoints(n)}>
                      {formatYen(n)}pt
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">カート（localStorage）</h3>
                {state.cart.length === 0 ? (
                  <p className="text-xs text-panel-subtle">空</p>
                ) : (
                  <ul className="flex flex-col gap-0.5 text-xs">
                    {state.cart.map((i) => (
                      <li key={`${i.productId}:${i.color}`} className="flex justify-between gap-2">
                        <span>
                          {i.productId} / <span className="font-sans">{colorLabel(i.color)}</span>
                        </span>
                        <span className="text-panel-subtle">
                          ×{i.qty}（在庫{state.stock[i.productId][i.color]}）
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t border-panel-border pt-4">
                <button
                  type="button"
                  className={cn(qaButton, 'h-8 border-qa text-qa')}
                  onClick={() => {
                    resetState()
                    window.location.reload()
                  }}
                  data-testid="qa-reset-all"
                >
                  <RotateCcw aria-hidden="true" />
                  localStorage初期化（初期マスタ・5,000ptにリセット）
                </button>
                <button type="button" className={cn(qaButton, 'h-8')} onClick={() => window.location.reload()} data-testid="qa-reload">
                  <RefreshCw aria-hidden="true" />
                  画面をリロード
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
