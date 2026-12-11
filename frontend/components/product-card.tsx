'use client'

import Link from 'next/link'
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Cpu, Eye, HardDrive, MemoryStick, PackageSearch, ShoppingCart } from 'lucide-react'
import dynamic from 'next/dynamic'
import Image from '@/components/catalog-image'
import { useCart } from '@/lib/cart-context'
import { feedbackSpring } from '@/lib/motion-presets'
import type { Accessory, Product } from '@/lib/types'
import { cn } from '@/lib/utils'

const QuickViewModal = dynamic(() => import('@/components/product-quick-view'))

const STOCK_LABELS = {
  in_stock: 'متوفر',
  limited: 'كمية محدودة',
  out_of_stock: 'غير متوفر حاليًا',
}

export default function ProductCard({ product, className }: { product: Product | Accessory; className?: string }) {
  const { addItem, addAccessory } = useCart()
  const [quickViewOpen, setQuickViewOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const laptop = 'cpu' in product ? product : null
  const href = laptop ? `/laptops/${laptop.id}` : null
  const stock = laptop?.stockStatus
  const badge = laptop?.badge || laptop?.discountBadge
  const specs = laptop ? [
    { icon: Cpu, text: laptop.specs?.cpu || laptop.cpu },
    { icon: MemoryStick, text: laptop.specs?.ram || laptop.ram },
    { icon: HardDrive, text: laptop.specs?.storage || laptop.storage },
  ].filter(spec => spec.text) : []

  const title = <bdi>{product.name}</bdi>
  const photo = product.photos?.[0] ? (
    <Image src={product.photos[0]} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 270px" className="object-contain p-3 sm:p-5" />
  ) : <PackageSearch size={36} strokeWidth={1.4} aria-hidden="true" />

  return (
    <article className={cn('catalog-card premium-product group relative flex h-full min-w-0 flex-col', className)}>
      <div className="product-media">
        {href ? <Link href={href} tabIndex={-1} aria-hidden="true" className="product-photo">{photo}</Link>
          : <button type="button" aria-label={'عرض تفاصيل ' + product.name} tabIndex={-1} onClick={() => setQuickViewOpen(true)} className="product-photo">{photo}</button>}
        {badge && <span className="product-badge">{badge}</span>}
        <button type="button" aria-label={'عرض سريع: ' + product.name} className="product-quick" onClick={() => setQuickViewOpen(true)}>
          <Eye size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="product-card-body">
        {'category' in product && product.category && <span className="product-meta">{product.category}</span>}
        {laptop?.model && laptop.model !== product.name && <span className="product-meta"><bdi>{laptop.model}</bdi></span>}
        <h3>{href ? <Link href={href}>{title}</Link> : <button type="button" onClick={() => setQuickViewOpen(true)}>{title}</button>}</h3>
        {specs.length > 0 && (
          <ul className="product-specs">
            {specs.map(({ icon: Icon, text }) => <li key={text}><Icon size={13} aria-hidden="true" /><bdi>{text}</bdi></li>)}
          </ul>
        )}
        {!laptop && product.description && <p className="line-clamp-2 text-sm text-ink-muted">{product.description}</p>}
        <div className="product-card-bottom">
          <div>
            <div className="product-price">{product.price.toLocaleString('ar-EG')} <span>ج.م</span></div>
            {stock && <span className="product-stock" data-stock={stock}>{STOCK_LABELS[stock]}</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              className="store-action product-add"
              disabled={stock === 'out_of_stock'}
              whileTap={reduceMotion ? undefined : { scale: 0.95 }}
              transition={feedbackSpring}
              aria-label={'أضف للسلة: ' + product.name}
              onClick={() => { if ('cpu' in product) addItem(product); else addAccessory(product) }}
            >
              <ShoppingCart size={16} aria-hidden="true" /> أضف
            </motion.button>
            {href && <Link aria-label={'عرض تفاصيل ' + product.name} href={href} className="product-details"><ArrowLeft size={16} aria-hidden="true" /></Link>}
          </div>
        </div>
      </div>
      {quickViewOpen && <QuickViewModal product={product} open={quickViewOpen} onOpenChange={setQuickViewOpen} />}
    </article>
  )
}
