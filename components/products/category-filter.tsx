'use client'

import { useState } from 'react'
import { Check, ChevronDown, ListFilter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type FilterValue = 'all' | 'in-stock'

const OPTIONS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'in-stock', label: '在庫ありのみ表示' },
]

export function CategoryFilter({
  value,
  onChange,
}: {
  value: FilterValue
  onChange: (value: FilterValue) => void
}) {
  const [open, setOpen] = useState(false)
  const current = OPTIONS.find((o) => o.value === value)

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <Button
        variant="outline"
        size="lg"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        data-testid="category-filter"
      >
        <ListFilter aria-hidden="true" />
        カテゴリ絞り込み
        <span className="text-muted-foreground">：{current?.label}</span>
        <ChevronDown aria-hidden="true" className={cn('transition-transform', open && 'rotate-180')} />
      </Button>
      {open && (
        <div className="absolute top-full left-0 z-30 pt-1">
          <div role="menu" className="flex min-w-52 flex-col rounded-lg border bg-popover p-1 text-popover-foreground shadow-md">
            {OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={option.value === value}
                data-testid={`filter-${option.value}`}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className="flex items-center justify-between gap-4 rounded-md px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
              >
                {option.label}
                {option.value === value && <Check className="size-4 text-primary" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
