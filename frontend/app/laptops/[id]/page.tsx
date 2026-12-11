'use client'

import { use } from 'react'
import { notFound } from 'next/navigation'
import useSWR from 'swr'
import StoreLayout from '@/components/store-layout'
import LoadError from '@/components/load-error'
import type { Product } from '@/lib/types'
import ProductDetailClient from './product-detail-client'
import api from '@/lib/api'

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const validId = Boolean(id && id !== 'undefined')
  const { data: product, error, isLoading, mutate } = useSWR<Product, Error>(
    validId ? `/api/products/${encodeURIComponent(id)}` : null,
    () => api.get_product(id),
    { shouldRetryOnError: false }
  )
  const { data: related } = useSWR(product ? '/api/products?page=1' : null, () => api.get_products())
  const items = Array.isArray(related) ? related : related?.items ?? []
  const allProducts = items.filter(item => item.id !== id).slice(0, 3)

  if (isLoading) {
    return (
      <StoreLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="aspect-square bg-surface-1 rounded-[20px] animate-pulse" />
              <div className="flex gap-2">
                <div className="w-20 h-20 bg-surface-1 rounded-xl animate-pulse" />
                <div className="w-20 h-20 bg-surface-1 rounded-xl animate-pulse" />
                <div className="w-20 h-20 bg-surface-1 rounded-xl animate-pulse" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-8 bg-surface-1 rounded-xl animate-pulse w-3/4" />
              <div className="h-6 bg-surface-1 rounded-xl animate-pulse w-1/2" />
              <div className="h-4 bg-surface-1 rounded-xl animate-pulse w-full" />
              <div className="h-4 bg-surface-1 rounded-xl animate-pulse w-full" />
              <div className="h-24 bg-surface-1 rounded-xl animate-pulse" />
              <div className="h-12 bg-surface-1 rounded-xl animate-pulse w-1/3" />
            </div>
          </div>
        </div>
      </StoreLayout>
    )
  }

  const missing = error?.message === 'المنتج غير موجود' || error?.message === 'API error: 404'
  if (!product && error && !missing) {
    return (
      <StoreLayout>
        <div className="page-frame py-10">
          <h1 className="page-title mb-4">تفاصيل اللابتوب</h1>
          <LoadError message="تعذّر تحميل تفاصيل اللابتوب." onRetry={() => void mutate()} />
        </div>
      </StoreLayout>
    )
  }

  if (!product) {
    notFound()
  }

  return (
    <StoreLayout>
      <ProductDetailClient key={id} product={product} allProducts={allProducts} />
    </StoreLayout>
  )
}
