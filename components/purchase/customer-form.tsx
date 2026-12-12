'use client'

import { Lock, LockOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { CustomerErrors, CustomerInfo } from '@/lib/validation'
import { cn } from '@/lib/utils'

const FIELDS: {
  key: keyof CustomerInfo
  label: string
  placeholder: string
  hint: string
  type?: string
  autoComplete: string
  inputMode?: 'numeric' | 'email' | 'tel'
}[] = [
  { key: 'name', label: '氏名', placeholder: '山田 太郎', hint: '漢字・ひらがな・カタカナ・英字・スペース・長音（ー）／最大50文字', autoComplete: 'name' },
  { key: 'postal', label: '郵便番号', placeholder: '1000001', hint: '半角数字7桁（ハイフンなし）', autoComplete: 'postal-code', inputMode: 'numeric' },
  { key: 'address', label: '住所', placeholder: '東京都千代田区千代田1-1', hint: '漢字・かな・英数字・スペース・ハイフン（- / ー）／最大100文字', autoComplete: 'street-address' },
  { key: 'phone', label: '電話番号', placeholder: '09012345678', hint: '半角数字10〜11桁（ハイフンなし）', autoComplete: 'tel', inputMode: 'tel' },
  { key: 'email', label: 'メールアドレス', placeholder: 'user@example.com', hint: '半角英数字と @ . - _ + ／最大254文字', type: 'email', autoComplete: 'email', inputMode: 'email' },
]

export function CustomerForm({
  values,
  errors,
  confirmed,
  onChange,
  onConfirm,
  onEdit,
}: {
  values: CustomerInfo
  errors: CustomerErrors
  confirmed: boolean
  onChange: (key: keyof CustomerInfo, value: string) => void
  onConfirm: () => void
  onEdit: () => void
}) {
  return (
    <section aria-labelledby="customer-heading" className="flex flex-col gap-5 rounded-lg border bg-card p-5">
      <div className="flex items-center justify-between gap-4">
        <h2 id="customer-heading" className="text-lg font-semibold">
          お届け先情報
        </h2>
        <span
          data-testid="customer-status"
          className={cn(
            'flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
            confirmed ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
          )}
        >
          {confirmed ? <Lock className="size-3" aria-hidden="true" /> : <LockOpen className="size-3" aria-hidden="true" />}
          {confirmed ? '確定済み' : '未確定'}
        </span>
      </div>

      <form
        noValidate
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!confirmed) onConfirm()
        }}
      >
        {FIELDS.map((field) => {
          const id = `customer-${field.key}`
          const error = errors[field.key]
          return (
            <div key={field.key} className={cn('flex flex-col gap-1.5', (field.key === 'address' || field.key === 'email') && 'md:col-span-2')}>
              <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium">
                {field.label}
                <span className="rounded-sm bg-destructive/10 px-1.5 text-xs text-destructive">必須</span>
              </label>
              <input
                id={id}
                name={field.key}
                type={field.type ?? 'text'}
                value={values[field.key]}
                onChange={(e) => onChange(field.key, e.target.value)}
                disabled={confirmed}
                placeholder={field.placeholder}
                autoComplete={field.autoComplete}
                inputMode={field.inputMode}
                aria-invalid={error ? true : undefined}
                aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`}
                data-testid={id}
                className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive"
              />
              <p id={`${id}-hint`} className="text-xs text-muted-foreground">
                {field.hint}
              </p>
              {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-destructive" data-testid={`${id}-error`}>
                  {error}
                </p>
              )}
            </div>
          )
        })}

        <div className="flex gap-3 md:col-span-2">
          <Button type="submit" size="lg" disabled={confirmed} data-testid="customer-confirm">
            <Lock aria-hidden="true" />
            お客様情報を確定する
          </Button>
          <Button type="button" variant="outline" size="lg" disabled={!confirmed} onClick={onEdit} data-testid="customer-edit">
            <LockOpen aria-hidden="true" />
            お客様情報変更
          </Button>
        </div>
      </form>
    </section>
  )
}
