'use client'

import { useState, useMemo } from 'react'
import useSWR from 'swr'
import { Search, Headphones } from 'lucide-react'
import StoreBreadcrumbs from '@/components/store-breadcrumbs'
import StoreLayout from '@/components/store-layout'
import LoadError from '@/components/load-error'
import ProductCard from '@/components/product-card'
import { fetcher } from '@/lib/fetcher'
import type { Accessory } from '@/lib/types'
import { cn } from '@/lib/utils'
import CatalogFilters from '@/components/catalog-filters'
import CatalogSort, { orderCatalogPage, type CatalogSortValue } from '@/components/catalog-sort'
import ProductCardSkeleton from '@/components/ProductSection/ProductCardSkeleton'
import { StaggerGroup, StaggerItem } from '@/components/home/stagger'

const EMPTY_ACCESSORIES: Accessory[] = []

export default function AccessoriesPage() {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<CatalogSortValue>('default')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const { data, isLoading, error, mutate } = useSWR<{ items: Accessory[]; total: number; page: number; pages: number }>(
    `/api/accessories?page=${page}&search=${encodeURIComponent(search)}`,
    fetcher
  )

  const accessories = data?.items ?? EMPTY_ACCESSORIES
  const totalPages = data?.pages || 1

  const categories = useMemo(() => {
    const set = new Set<string>()
    accessories.forEach(a => {
      if (a.category) set.add(a.category)
    })
    return Array.from(set)
  }, [accessories])

  const filtered = useMemo(() => {
    return accessories.filter(a => {
      if (!a.visible) return false
      if (selectedCategory !== 'all' && a.category !== selectedCategory) return false
      return true
    })
  }, [accessories, selectedCategory])

  return (
    <StoreLayout>
      <div className="page-frame py-8 sm:py-12">
        <StoreBreadcrumbs current="الإكسسوارات والملحقات" />
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="page-title">الإكسسوارات والملحقات</h1>
            <p className="font-body text-ink-muted text-sm mt-1">
              تصفح تشكيلة واسعة من الحقائب، الماوسات، الشواحن، والسماعات المتميزة
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="ابحث عن إكسسوار..."
              className="w-full ps-9 pe-4 py-2 rounded-full border border-hairline font-body text-sm bg-canvas focus:outline-none focus:ring-2 focus:ring-[#0EA8A3]/30"
            />
          </div>
        </div>

        {/* Category Pills */}
        {categories.length > 0 && (
          <CatalogFilters active={selectedCategory !== 'all'}>
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => setSelectedCategory('all')}
              className={cn(
                'min-h-10 px-3 py-2 rounded-lg text-xs font-body font-semibold transition-colors',
                selectedCategory === 'all'
                  ? 'bg-brand-primary text-white'
                  : 'bg-surface-1 text-ink-muted hover:bg-surface-2'
              )}
            >
              الكل
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'min-h-10 px-3 py-2 rounded-lg text-xs font-body font-semibold transition-colors',
                  selectedCategory === cat
                    ? 'bg-brand-primary text-white'
                    : 'bg-surface-1 text-ink-muted hover:bg-surface-2'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          </CatalogFilters>
        )}

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : error && !data ? (
              <LoadError message="تعذّر تحميل المنتجات." onRetry={() => { void mutate() }} />
            ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-surface-1 flex items-center justify-center">
              <Headphones className="w-8 h-8 text-ink-muted" />
            </div>
            <h3 className="font-sans font-bold text-ink text-xl">لا توجد إكسسوارات</h3>
            <p className="font-body text-ink-muted text-sm">جرب البحث بكلمات أخرى أو اختر فئة مختلفة.</p>
          </div>
        ) : (
          <>
            <div className="mb-4 flex justify-end"><CatalogSort value={sort} onChange={setSort} /></div>
            <StaggerGroup className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5" amount={0.03} staggerDelay={0.022}>
              {orderCatalogPage(filtered, sort).map(acc => (
                <StaggerItem className="min-w-0" key={acc.id}><ProductCard product={acc} /></StaggerItem>
              ))}
            </StaggerGroup>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="min-h-10 px-3 py-2 rounded-lg border border-hairline font-body text-sm text-ink hover:bg-surface-1 disabled:opacity-50"
                >
                  السابق
                </button>
                <span className="font-body text-sm text-ink-muted">
                  الصفحة {page} من {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="min-h-10 px-3 py-2 rounded-lg border border-hairline font-body text-sm text-ink hover:bg-surface-1 disabled:opacity-50"
                >
                  التالي
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </StoreLayout>
  )
}
