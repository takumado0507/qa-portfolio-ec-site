import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function QuantityStepper({
  value,
  onDecrement,
  onIncrement,
  decrementDisabled,
  incrementDisabled,
  label,
}: {
  value: number
  onDecrement: () => void
  onIncrement: () => void
  decrementDisabled?: boolean
  incrementDisabled?: boolean
  label: string
}) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label={`${label}の数量`}>
      <Button
        variant="outline"
        size="icon"
        onClick={onDecrement}
        disabled={decrementDisabled}
        aria-label="数量を1減らす"
        data-testid="qty-decrement"
      >
        <Minus aria-hidden="true" />
      </Button>
      <output
        aria-live="polite"
        data-testid="qty-value"
        className="flex h-8 min-w-12 items-center justify-center rounded-md border bg-background px-2 font-mono text-sm tabular-nums"
      >
        {value}
      </output>
      <Button
        variant="outline"
        size="icon"
        onClick={onIncrement}
        disabled={incrementDisabled}
        aria-label="数量を1増やす"
        data-testid="qty-increment"
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  )
}
