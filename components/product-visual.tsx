import { Package } from 'lucide-react'
import { cn } from '@/lib/utils'
import { colorLabel, type ColorId } from '@/lib/shop-data'

const SWATCH: Record<ColorId, string> = {
  white: 'bg-swatch-white text-foreground',
  black: 'bg-swatch-black text-background',
  gray: 'bg-swatch-gray text-foreground',
}

export function ProductVisual({
  productId,
  color,
  soldOut = false,
  size = 'lg',
}: {
  productId: string
  color: ColorId
  soldOut?: boolean
  size?: 'lg' | 'sm'
}) {
  return (
    <div
      role="img"
      aria-label={`${productId} ${colorLabel(color)}の商品画像${soldOut ? '（SOLD OUT）' : ''}`}
      className={cn(
        'relative flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-md border',
        SWATCH[color],
        size === 'lg' ? 'aspect-[4/3] w-full gap-2' : 'size-20 gap-1',
      )}
    >
      <Package
        aria-hidden="true"
        strokeWidth={1.25}
        className={cn('opacity-80', size === 'lg' ? 'size-16' : 'size-8')}
      />
      <span className={cn('font-mono opacity-70', size === 'lg' ? 'text-xs' : 'text-[10px]')}>
        {productId}
      </span>
      {soldOut && (
        <div className="absolute inset-0 flex items-center justify-center bg-foreground/45">
          <span
            data-testid="sold-out-badge"
            className={cn(
              'rotate-[-8deg] rounded-sm bg-destructive font-bold tracking-widest text-background shadow-md',
              size === 'lg' ? 'px-4 py-1.5 text-lg' : 'px-1.5 py-0.5 text-[10px]',
            )}
          >
            SOLD OUT
          </span>
        </div>
      )}
    </div>
  )
}
