'use client'

import { useState, type ReactNode } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

export default function CatalogFilters({ children, active }: { children: ReactNode; active: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="hidden sm:block">{children}</div>
      <div className="mb-4 sm:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="store-panel inline-flex min-h-11 items-center gap-2 px-4 text-sm font-bold">
            <SlidersHorizontal size={16} aria-hidden="true" />
            تصفية المنتجات
            {active && <span className="size-2 rounded-full bg-brand-primary" aria-label="تصفية نشطة" />}
          </SheetTrigger>
          <SheetContent side="bottom" dir="rtl" className="store-overlay max-h-[85dvh] overflow-y-auto rounded-t-3xl p-5">
            <SheetTitle className="pe-12">تصفية المنتجات</SheetTitle>
            {children}
            <button type="button" onClick={() => setOpen(false)} className="store-action">عرض النتائج</button>
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
