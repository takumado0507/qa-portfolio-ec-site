'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tone = 'error' | 'success' | 'info'
type Notice = { id: number; message: string; tone: Tone }

const NoticeContext = createContext<{ notify: (message: string, tone?: Tone) => void } | null>(
  null,
)

const ICONS = { error: CircleAlert, success: CircleCheck, info: Info }

export function NoticeProvider({ children }: { children: React.ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setNotices((list) => list.filter((n) => n.id !== id))
  }, [])

  const notify = useCallback(
    (message: string, tone: Tone = 'info') => {
      const id = nextId.current++
      setNotices((list) => [...list.slice(-5), { id, message, tone }])
      window.setTimeout(() => dismiss(id), 8000)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ notify }), [notify])

  return (
    <NoticeContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-20 right-6 z-50 flex w-96 max-w-[calc(100vw-3rem)] flex-col gap-2"
      >
        {notices.map((notice) => {
          const Icon = ICONS[notice.tone]
          return (
            <div
              key={notice.id}
              role={notice.tone === 'error' ? 'alert' : 'status'}
              data-testid={`notice-${notice.tone}`}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-lg border bg-card p-3 text-sm leading-relaxed text-card-foreground shadow-lg animate-in fade-in slide-in-from-right-4',
                notice.tone === 'error' && 'border-destructive/40',
                notice.tone === 'success' && 'border-primary/40',
              )}
            >
              <Icon
                aria-hidden="true"
                className={cn(
                  'mt-0.5 size-4 shrink-0',
                  notice.tone === 'error' && 'text-destructive',
                  notice.tone === 'success' && 'text-primary',
                  notice.tone === 'info' && 'text-muted-foreground',
                )}
              />
              <p className="flex-1 text-pretty">{notice.message}</p>
              <button
                type="button"
                onClick={() => dismiss(notice.id)}
                className="rounded text-muted-foreground hover:text-foreground"
                aria-label="通知を閉じる"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </NoticeContext.Provider>
  )
}

export function useNotice() {
  const ctx = useContext(NoticeContext)
  if (!ctx) throw new Error('useNotice must be used within NoticeProvider')
  return ctx
}
