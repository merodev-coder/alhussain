'use client'

import { use, useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import { notFound } from 'next/navigation'
import { PackageSearch, Search, SlidersHorizontal } from 'lucide-react'
import StoreBreadcrumbs from '@/components/store-breadcrumbs'
import StoreLayout from '@/components/store-layout'
import LoadError from '@/components/load-error'
import ProductCard from '@/components/product-card'
import { fetcher } from '@/lib/fetcher'
import type { Accessory } from '@/lib/types'
import { CATEGORY_PAGE_META, CATEGORY_PAGE_SLUGS, type CategoryPageSlug } from '@/lib/category-routes'
import { cn } from '@/lib/utils'
import CatalogFilters from '@/components/catalog-filters'
import CatalogSort, { orderCatalogPage, type CatalogSortValue } from '@/components/catalog-sort'
import ProductCardSkeleton from '@/components/ProductSection/ProductCardSkeleton'
import { StaggerGroup, StaggerItem } from '@/components/home/stagger'

const EMPTY_ACCESSORIES: Accessory[] = []

function isCategorySlug(value: string): value is CategoryPageSlug {
  return (CATEGORY_PAGE_SLUGS as readonly string[]).includes(value)
}

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)

  if (!isCategorySlug(slug)) {
    notFound()
  }

  return <CategoryPageContent key={slug} slug={slug} />
}

function CategoryPageContent({ slug }: { slug: CategoryPageSlug }) {
  const meta = CATEGORY_PAGE_META[slug]
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<CatalogSortValue>('default')
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (query.trim() === search) return
    const timer = setTimeout(() => {
      setSearch(query.trim())
      setSelectedSubCategory('all')
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [query, search])

  const { data, isLoading, error, mutate } = useSWR<{ items: Accessory[]; total: number; page: number; pages: number }>(
    `/api/accessories?homeSection=${slug}&page=${page}&limit=24${search ? `&search=${encodeURIComponent(search)}` : ''}`,
    fetcher
  )

  const items = data?.items ?? EMPTY_ACCESSORIES
  const totalPages = data?.pages || 1

  const subCategories = useMemo(() => {
    const set = new Set<string>()
    items.forEach(a => {
      if (a.category) set.add(a.category)
    })
    return Array.from(set)
  }, [items])

  const filtered = useMemo(() => {
    return items.filter(a => {
      if (!a.visible) return false
      if (selectedSubCategory !== 'all' && a.category !== selectedSubCategory) return false
      return true
    })
  }, [items, selectedSubCategory])

  return (
    <StoreLayout>
      <div className="page-frame py-8 sm:py-12">
        <StoreBreadcrumbs current={meta.title} />
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="page-title">{meta.title}</h1>
            <p className="font-body text-ink-muted text-sm mt-1.5 max-w-2xl">{meta.description}</p>
            {data && <p className="mt-2 text-sm text-ink-muted">
              {selectedSubCategory === 'all' ? `${data.total.toLocaleString('ar-EG')} منتج` : `${filtered.length.toLocaleString('ar-EG')} نتيجة في هذه الصفحة`}
            </p>}
          </div>
          <label className="store-panel flex min-h-11 items-center gap-2 ps-3 sm:w-64">
            <Search aria-hidden="true" size={17} className="shrink-0 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              aria-label="ابحث في هذا القسم"
              placeholder="ابحث في هذا القسم"
              className="min-w-0 flex-1 rounded-e-3xl bg-transparent py-2 pe-3 text-sm text-ink"
            />
          </label>
        </div>

        {/* Sub-category pills */}
        {subCategories.length > 0 && (
          <CatalogFilters active={selectedSubCategory !== 'all'}>
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <span className="flex items-center gap-1.5 font-body text-xs text-ink-muted me-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              تصفية:
            </span>
            <button
              type="button"
              aria-pressed={selectedSubCategory === 'all'}
              onClick={() => setSelectedSubCategory('all')}
              className={cn(
                'min-h-10 px-3 py-2 rounded-lg text-xs font-body font-semibold transition-colors',
                selectedSubCategory === 'all'
                  ? 'bg-brand-primary text-white'
                  : 'bg-surface-1 text-ink-muted hover:bg-surface-2'
              )}
            >
              الكل
            </button>
            {subCategories.map(cat => (
              <button
                key={cat}
                type="button"
                aria-pressed={selectedSubCategory === cat}
                onClick={() => setSelectedSubCategory(cat)}
                className={cn(
                  'min-h-10 px-3 py-2 rounded-lg text-xs font-body font-semibold transition-colors',
                  selectedSubCategory === cat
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
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-surface-1 flex items-center justify-center">
              <PackageSearch className="w-8 h-8 text-ink-muted" />
            </div>
            <h3 className="font-sans font-bold text-ink text-xl">
              {items.length === 0 ? 'لا توجد منتجات بعد في هذا القسم' : 'لا توجد نتائج مطابقة'}
            </h3>
            <p className="font-body text-ink-muted text-sm">سيتم إضافة المنتجات قريباً.</p>
          </div>
        ) : (
          <>
            <div className="mb-4 flex justify-end"><CatalogSort value={sort} onChange={setSort} /></div>
            <StaggerGroup className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5" amount={0.03} staggerDelay={0.022}>
              {orderCatalogPage(filtered, sort).map(item => (
                <StaggerItem className="min-w-0" key={item.id}><ProductCard product={item} /></StaggerItem>
              ))}
            </StaggerGroup>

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
