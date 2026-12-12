'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Coins, ShoppingCart, Store } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { formatYen } from '@/lib/shop-data'
import { getStaleBadgeCount, useShopState } from '@/lib/shop-store'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const pathname = usePathname()
  const state = useShopState()
  const cartCount = state ? state.cart.reduce((sum, item) => sum + item.qty, 0) + getStaleBadgeCount() : 0

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
        <Link
          href="/products"
          className="flex items-center gap-3 rounded-md"
          data-testid="site-logo"
        >
          <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Store className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-bold tracking-tight">QA TEST STORE</span>
            <span className="text-xs text-muted-foreground">QAテスト検証用ECサイト</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Coins className="size-4" aria-hidden="true" />
            保有ポイント
            <span className="font-mono font-semibold text-foreground tabular-nums" data-testid="header-points">
              {state ? `${formatYen(state.points)}pt` : '—'}
            </span>
          </p>
          <Link
            href="/cart"
            data-testid="header-cart"
            aria-label={`カート（${cartCount}点）`}
            onClick={(event) => {
              if (pathname === '/cart') {
                event.preventDefault()
                window.location.reload()
              }
            }}
            className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'relative gap-2 px-3')}
          >
            <ShoppingCart aria-hidden="true" />
            カート
            <span
              data-testid="cart-badge"
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 font-mono text-xs font-semibold text-primary-foreground tabular-nums"
            >
              {cartCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}
