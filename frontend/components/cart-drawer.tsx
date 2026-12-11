'use client'

import Image from '@/components/catalog-image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { feedbackSpring, panelTransition } from '@/lib/motion-presets'
import Link from 'next/link'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useCart } from '@/lib/cart-context'

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQty, total } = useCart()

  const reduceMotion = useReducedMotion()

  return (
    <Sheet open={isOpen} onOpenChange={open => !open && closeCart()}>
      <SheetContent side="right" dir="rtl" className="store-overlay !w-full !max-w-md gap-0 flex flex-col p-0 bg-canvas border-s border-hairline">
        <SheetHeader className="ps-4 pe-16 py-4 border-b border-hairline">
          <SheetTitle className="font-sans font-bold text-ink text-lg text-start">
            سلة التسوق
            {items.length > 0 && (
              <span className="ms-2 text-sm font-body font-normal text-ink-muted">
                ({items.length} منتج)
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-5">
            <div className="w-16 h-16 rounded-full bg-surface-1 flex items-center justify-center">
              <ShoppingBag className="w-8 h-8 text-ink-muted" />
            </div>
            <p className="font-body text-ink-muted text-center">سلتك فارغة</p>
            <p className="max-w-xs text-center text-sm text-ink-muted">تصفح المنتجات وأضف ما تحتاجه إلى سلتك.</p>
            <Link
              href="/laptops"
              onClick={closeCart}
              className="inline-flex min-h-11 items-center store-action px-4"
            >
              تصفح المنتجات
            </Link>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 space-y-2.5 sm:px-5">
              <AnimatePresence initial={false}>
              {items.map(item => {
                const addonsPrice = (item.selectedAddons || []).reduce((sum, a) => sum + a.price * a.qty, 0)
                const unitPrice = item.product.price + addonsPrice
                const lineTotal = unitPrice * item.qty
                const lineId = item.product.id + ':' + (item.selectedAddons || []).map(addon => addon.addonId + ':' + addon.qty).sort().join(',')

                return (
                  <motion.div key={lineId} layout={!reduceMotion} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -5 }} transition={panelTransition} className="store-panel flex gap-3 p-3">
                    <div className="size-14 sm:size-20 rounded-md overflow-hidden shrink-0 bg-canvas relative">
                      {item.product.photos?.[0] ? (
                        <Image
                          src={item.product.photos[0]}
                          alt={item.product.name}
                          fill
                          sizes="80px" className="object-contain"
                        />
                      ) : (
                        <div className="w-full h-full bg-surface-2" />
                      )}
                    </div>
                    <div className="flex-1 flex flex-col gap-1 min-w-0">
                      <p className="font-sans font-bold text-sm text-ink line-clamp-1 leading-snug">
                        {item.product.name}
                      </p>

                      {/* Addons list */}
                      {item.selectedAddons && item.selectedAddons.length > 0 && (
                        <div className="text-[11px] font-body text-ink-muted space-y-0.5 bg-canvas/60 p-1.5 rounded-lg border border-hairline/60">
                          {item.selectedAddons.map((ad, i) => (
                            <div key={i} className="flex justify-between">
                              <span>+ {ad.name}</span>
                              <span className="font-semibold text-brand-primary">
                                {(ad.price * ad.qty).toLocaleString('ar-EG')} ج.م
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="font-sans font-bold text-brand-primary text-sm">
                        {lineTotal.toLocaleString('ar-EG')} ج.م
                      </p>
                      {item.qty > 1 && <p className="text-xs text-ink-muted">{unitPrice.toLocaleString('ar-EG')} ج.م للقطعة</p>}
                      <div className="flex items-center gap-2 mt-auto">
                        <button
                          onClick={() => updateQty(item.product.id, item.qty - 1)}
                          className="size-9 shrink-0 rounded-md bg-canvas border border-hairline flex items-center justify-center hover:bg-surface-2 transition-colors"
                          aria-label="تقليل"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <motion.span key={item.qty} initial={reduceMotion ? false : { scale: 0.8 }} animate={{ scale: 1 }} transition={feedbackSpring} className="min-w-5 text-center text-sm font-bold tabular-nums" aria-live="polite">{item.qty}</motion.span>
                        <button
                          onClick={() => updateQty(item.product.id, item.qty + 1)}
                          className="size-9 shrink-0 rounded-md bg-canvas border border-hairline flex items-center justify-center hover:bg-surface-2 transition-colors"
                          aria-label="زيادة"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="ms-auto size-9 shrink-0 rounded-md bg-destructive/10 flex items-center justify-center hover:bg-destructive/20 transition-colors"
                          aria-label="حذف"
                        >
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-hairline space-y-3 bg-canvas">
              <div className="flex items-center justify-between">
                <span className="font-body text-ink-muted">المجموع الفرعي</span>
                <span className="font-sans font-bold text-xl tabular-nums text-ink">
                  {total.toLocaleString('ar-EG')} ج.م
                </span>
              </div>
              <p className="text-sm text-ink-muted">تُحسب تكلفة الشحن عند اختيار طريقة التوصيل.</p>
              <Link href="/checkout" onClick={closeCart} className="flex min-h-12 w-full items-center justify-center store-action px-3 font-sans">
                إتمام الطلب
              </Link>
              <button
                onClick={closeCart}
                className="w-full text-center font-body text-sm text-ink-muted hover:text-brand-primary transition-colors"
              >
                متابعة التسوق
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
