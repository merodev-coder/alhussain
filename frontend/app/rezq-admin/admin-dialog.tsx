'use client'

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export default function AdminDialog({
  title,
  onClose,
  children,
  className,
  preventOutside = false,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
  className?: string
  preventOutside?: boolean
}) {
  return (
    <Dialog open disablePointerDismissal={preventOutside} onOpenChange={open => { if (!open) onClose() }}>
      <DialogContent
        dir="rtl"
        showCloseButton={false}
        className={cn('admin-workspace !block max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain rounded-xl border border-hairline bg-canvas p-0 text-ink shadow-xl sm:max-h-[calc(100dvh-3rem)]', className)}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  )
}
