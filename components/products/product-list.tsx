'use client'

import { useState } from 'react'
import { CategoryFilter, type FilterValue } from './category-filter'
import { ProductCard } from './product-card'
import { PageSkeleton } from '@/components/page-skeleton'
import { COLORS, PRODUCTS } from '@/lib/shop-data'
import { useShopState } from '@/lib/shop-store'

export function ProductList() {
  const state = useShopState()
  const [filter, setFilter] = useState<FilterValue>('all')

  if (!state) return <PageSkeleton />

  const visible =
    filter === 'in-stock'
      ? PRODUCTS.filter((p) => COLORS.some((c) => state.stock[p.id][c.id] > 0))
      : PRODUCTS

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">商品一覧</h1>
          <p className="text-sm text-muted-foreground" data-testid="product-count">
            {visible.length}件の商品を表示中
          </p>
        </div>
        <CategoryFilter value={filter} onChange={setFilter} />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            stock={state.stock[product.id]}
            cart={state.cart}
          />
        ))}
      </div>
    </div>
  )
}
