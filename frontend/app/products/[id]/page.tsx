'use client'

import { use } from 'react'
import useSWR from 'swr'
import StoreLayout from '@/components/store-layout'
import StoreBreadcrumbs from '@/components/store-breadcrumbs'
import ProductCard from '@/components/product-card'
import LoadError from '@/components/load-error'
import { fetcher } from '@/lib/fetcher'
import type { Accessory } from '@/lib/types'
import { useCart } from '@/lib/cart-context'
import Image from '@/components/catalog-image'
import { ShoppingCart } from 'lucide-react'

export default function AccessoryProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: response, error, isLoading, mutate } = useSWR<Accessory | { item?: Accessory }>(`/api/accessories/${encodeURIComponent(id)}`, fetcher)
  const product = response && 'item' in response ? response.item : response as Accessory | undefined
  const { addAccessory } = useCart()
  const { data: relatedData } = useSWR<{ items: Accessory[] }>(product ? `/api/accessories?homeSection=${encodeURIComponent(product.homeSection || '')}&limit=8` : null, fetcher)
  const related = (relatedData?.items || []).filter(item => item.id !== id).slice(0, 4)

  return (
    <StoreLayout>
      <main className="page-frame py-6 sm:py-10">
        {product ? (
          <>
            <StoreBreadcrumbs current={product.name} parent={{ href: `/category/${product.homeSection || 'bags'}`, label: product.category || 'المنتجات' }} />
            <section className="grid gap-6 lg:grid-cols-2 lg:gap-10">
              <div className="relative aspect-square overflow-hidden rounded-2xl border border-hairline bg-surface-1">
                <Image src={product.photos?.[0] || '/placeholder.jpg'} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-contain p-5 sm:p-8" />
              </div>
              <div className="flex flex-col items-start gap-5 rounded-2xl border border-hairline bg-canvas p-5 sm:p-8">
                <span className="rounded-full bg-surface-1 px-3 py-1 font-body text-sm text-ink-muted">{product.category}</span>
                <h1 className="page-title"><bdi>{product.name}</bdi></h1>
                {product.description && <p className="font-body leading-7 text-ink-muted">{product.description}</p>}
                <p className="font-sans text-3xl font-extrabold text-brand-primary">{product.price.toLocaleString('ar-EG')} <span className="font-body text-base font-medium text-ink-muted">ج.م</span></p>
                <button type="button" onClick={() => addAccessory(product)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 font-body font-bold text-white sm:w-auto sm:min-w-52">
                  <ShoppingCart aria-hidden="true" size={18} /> أضف إلى السلة
                </button>
              </div>
            </section>
            {related.length > 0 && <section className="mt-12"><h2 className="page-title mb-5">منتجات مشابهة</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map(item => <ProductCard key={item.id} product={item} />)}</div></section>}
          </>
        ) : isLoading ? <div className="page-title py-16 text-center">جاري تحميل تفاصيل المنتج...</div>
          : error ? <LoadError message="تعذّر تحميل تفاصيل المنتج." onRetry={() => void mutate()} />
            : <div className="py-16 text-center font-body text-ink-muted">المنتج غير متاح حالياً.</div>}
      </main>
    </StoreLayout>
  )
}
