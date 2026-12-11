'use client'

import { Suspense, useState, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import useSWR from 'swr'
import { SlidersHorizontal, X } from 'lucide-react'
import StoreBreadcrumbs from '@/components/store-breadcrumbs'
import StoreLayout from '@/components/store-layout'
import LoadError from '@/components/load-error'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import ProductCard from '@/components/product-card'
import CatalogSort, { orderCatalogPage, type CatalogSortValue } from '@/components/catalog-sort'
import ProductCardSkeleton from '@/components/ProductSection/ProductCardSkeleton'
import { StaggerGroup, StaggerItem } from '@/components/home/stagger'
import { fetcher } from '@/lib/fetcher'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

type SpecType = 'cpu' | 'gpu' | 'ram' | 'storage'
type SpecGroups = Record<SpecType, { id: string; value: string }[]>

const STOCK_OPTIONS: { value: Product['stockStatus']; label: string }[] = [
  { value: 'in_stock', label: 'متوفر' },
  { value: 'limited', label: 'كمية محدودة' },
  { value: 'out_of_stock', label: 'غير متوفر' },
]

const PRICE_CEILING = 150000
const EMPTY_PRODUCTS: Product[] = []

function PillGroup({
  options,
  selected,
  onToggle,
}: {
  options: string[]
  selected: string[]
  onToggle: (v: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button
          key={opt}
          onClick={() => onToggle(opt)}
          className={cn(
            'px-3 py-1.5 rounded-full text-xs font-body font-medium transition-colors',
            selected.includes(opt)
              ? 'bg-brand-primary text-white'
              : 'bg-surface-1 text-ink-muted hover:bg-surface-2'
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-hairline pb-5 mb-5 last:border-b-0 last:mb-0 last:pb-0">
      <h4 className="font-sans font-bold text-sm text-ink mb-3">{title}</h4>
      {children}
    </div>
  )
}

function LaptopsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchTerm = (searchParams.get('search') ?? '').trim()

  const [pagination, setPagination] = useState({ searchTerm, page: 1 })
  if (pagination.searchTerm !== searchTerm) {
    setPagination({ searchTerm, page: 1 })
  }
  const page = pagination.searchTerm === searchTerm ? pagination.page : 1
  const setPage = (next: number | ((current: number) => number)) => {
    setPagination(current => ({
      searchTerm,
      page: typeof next === 'function' ? next(current.searchTerm === searchTerm ? current.page : 1) : next,
    }))
  }

  const { data, isLoading, error, mutate } = useSWR<{ items: Product[]; total: number; page: number; pages: number }>(
    `/api/products?page=${page}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ''}`,
    fetcher
  )
  const { data: specData } = useSWR<{ id: string; type: string; value: string }[]>('/api/spec-options', fetcher)

  const products = data?.items ?? EMPTY_PRODUCTS
  const totalPages = data?.pages || 1
  const specs = useMemo<SpecGroups>(
    () => {
      const grouped: SpecGroups = { cpu: [], gpu: [], ram: [], storage: [] }
      specData?.forEach(opt => {
        if (opt.type in grouped) {
          grouped[opt.type as SpecType].push({ id: opt.id, value: opt.value })
        }
      })
      return grouped
    },
    [specData]
  )

  const cpuOptions = specs.cpu.map(o => o.value)
  const gpuOptions = specs.gpu.map(o => o.value)
  const ramOptions = specs.ram.map(o => o.value)
  const storageOptions = specs.storage.map(o => o.value)

  const [cpuFilter, setCpuFilter] = useState<string[]>([])
  const [gpuFilter, setGpuFilter] = useState<string[]>([])
  const [ramFilter, setRamFilter] = useState<string[]>([])
  const [storageFilter, setStorageFilter] = useState<string[]>([])
  const [stockFilter, setStockFilter] = useState<string[]>([])
  const [priceMax, setPriceMax] = useState(PRICE_CEILING)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [sort, setSort] = useState<CatalogSortValue>('default')

  const toggle = (arr: string[], setArr: (v: string[]) => void, val: string) => {
    setArr(arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val])
    setPage(1) // Reset to page 1 when filters change
  }

  const clearAll = () => {
    setCpuFilter([])
    setGpuFilter([])
    setRamFilter([])
    setStorageFilter([])
    setStockFilter([])
    setPriceMax(PRICE_CEILING)
    setPage(1)
  }

  const hasFilters =
    cpuFilter.length > 0 ||
    gpuFilter.length > 0 ||
    ramFilter.length > 0 ||
    storageFilter.length > 0 ||
    stockFilter.length > 0 ||
    priceMax < PRICE_CEILING

  const clearSearch = () => router.push('/laptops')

  const filtered = useMemo(() => {
    return products.filter(p => {
      if (!p.visible) return false
      if (cpuFilter.length && !cpuFilter.some(c => p.cpu?.toLowerCase().includes(c.toLowerCase()))) return false
      if (gpuFilter.length && !gpuFilter.some(g => p.gpu?.toLowerCase().includes(g.toLowerCase()))) return false
      if (ramFilter.length && !ramFilter.some(r => p.ram?.toLowerCase().includes(r.toLowerCase()))) return false
      if (storageFilter.length && !storageFilter.some(s => p.storage?.toLowerCase().includes(s.toLowerCase()))) return false
      if (stockFilter.length && !stockFilter.includes(p.stockStatus)) return false
      if (p.price > priceMax) return false
      return true
    })
  }, [products, cpuFilter, gpuFilter, ramFilter, storageFilter, stockFilter, priceMax])

  const FiltersContent = (
    <div className="flex flex-col">
      {hasFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1 text-xs font-body text-red-500 hover:text-red-600 mb-4 w-fit"
        >
          <X className="w-3 h-3" />
          مسح الفلاتر
        </button>
      )}
      {cpuOptions.length > 0 && (
        <FilterSection title="المعالج (CPU)">
          <PillGroup options={cpuOptions} selected={cpuFilter} onToggle={v => toggle(cpuFilter, setCpuFilter, v)} />
        </FilterSection>
      )}
      {gpuOptions.length > 0 && (
        <FilterSection title="كارت الشاشة (GPU)">
          <PillGroup options={gpuOptions} selected={gpuFilter} onToggle={v => toggle(gpuFilter, setGpuFilter, v)} />
        </FilterSection>
      )}
      {ramOptions.length > 0 && (
        <FilterSection title="الرام (RAM)">
          <PillGroup options={ramOptions} selected={ramFilter} onToggle={v => toggle(ramFilter, setRamFilter, v)} />
        </FilterSection>
      )}
      {storageOptions.length > 0 && (
        <FilterSection title="التخزين (Storage)">
          <PillGroup options={storageOptions} selected={storageFilter} onToggle={v => toggle(storageFilter, setStorageFilter, v)} />
        </FilterSection>
      )}
      <FilterSection title="الحالة">
        <PillGroup
          options={STOCK_OPTIONS.map(s => s.label)}
          selected={STOCK_OPTIONS.filter(s => stockFilter.includes(s.value)).map(s => s.label)}
          onToggle={label => {
            const found = STOCK_OPTIONS.find(s => s.label === label)
            if (found) toggle(stockFilter, setStockFilter, found.value)
          }}
        />
      </FilterSection>
      <FilterSection title="الحد الأقصى للسعر">
        <div className="space-y-2">
          <input
            type="range"
            min={10000}
            max={PRICE_CEILING}
            step={5000}
            value={priceMax}
            onChange={e => {
              setPriceMax(Number(e.target.value))
              setPage(1)
            }}
            className="w-full accent-[#0EA8A3]"
          />
          <div className="flex justify-between font-body text-xs text-ink-muted">
            <span>10,000 ج.م</span>
            <span className="font-semibold text-brand-primary">{priceMax.toLocaleString('ar-EG')} ج.م</span>
          </div>
        </div>
      </FilterSection>
    </div>
  )

  return (
    <StoreLayout>
      <div className="page-frame py-8 sm:py-12">
        <StoreBreadcrumbs current="اللابتوبات" />
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="page-title">اللابتوبات</h1>
            {data && <p className="font-body text-ink-muted text-sm mt-1">
              {hasFilters ? `${filtered.length.toLocaleString('ar-EG')} نتيجة في هذه الصفحة` : `${data.total.toLocaleString('ar-EG')} منتج`}
            </p>}
            {searchTerm && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-surface-1 border border-hairline ps-4 pe-2 py-1.5">
                <span className="font-body text-sm text-ink">
                  نتائج البحث عن: <strong className="font-bold">{searchTerm}</strong>
                </span>
                <button
                  onClick={clearSearch}
                  className="p-1 rounded-full hover:bg-surface-2 text-ink-muted hover:text-ink transition-colors"
                  aria-label="إلغاء البحث"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 min-h-10 px-3 py-2 rounded-lg border border-hairline bg-canvas font-body text-sm text-ink hover:bg-surface-1 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            الفلاتر
            {hasFilters && <span className="w-2 h-2 rounded-full bg-brand-primary" />}
          </button>
        </div>

        <div className="flex gap-8">
          {/* Sidebar – desktop */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="store-panel p-5 sticky top-32">
              <h3 className="font-sans font-bold text-ink mb-5">الفلاتر</h3>
              {FiltersContent}
            </div>
          </aside>

          {/* Product grid */}
          <div className="flex-1 min-w-0">
            {isLoading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="جارٍ تحميل المنتجات">
                {Array.from({ length: 6 }, (_, index) => <ProductCardSkeleton key={index} />)}
              </div>
            ) : error && !data ? (
              <LoadError message="تعذّر تحميل المنتجات." onRetry={() => { void mutate() }} />
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
                <div className="w-16 h-16 rounded-full bg-surface-1 flex items-center justify-center">
                  <SlidersHorizontal className="w-8 h-8 text-ink-muted" />
                </div>
                <h3 className="font-sans font-bold text-ink text-xl">
                  {searchTerm
                    ? `لا توجد نتائج لـ "${searchTerm}"`
                    : products.length === 0
                      ? 'لا توجد منتجات بعد'
                      : 'لا توجد نتائج مطابقة'}
                </h3>
                <p className="font-body text-ink-muted text-sm">
                  {searchTerm
                    ? 'جرب كلمات أخرى مثل اسم الموديل أو المعالج أو الرام.'
                    : products.length === 0
                      ? 'سيتم إضافة المنتجات قريباً.'
                      : 'جرب تغيير الفلاتر للحصول على نتائج أخرى.'}
                </p>
                {searchTerm && (
                  <button onClick={clearSearch} className="font-body text-sm text-brand-primary hover:underline">
                    عرض كل اللابتوبات
                  </button>
                )}
                {hasFilters && (
                  <button onClick={clearAll} className="font-body text-sm text-brand-primary hover:underline">
                    مسح الفلاتر
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-4 flex justify-end"><CatalogSort value={sort} onChange={setSort} /></div>
                <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5" amount={0.03} staggerDelay={0.022}>
                  {orderCatalogPage(filtered, sort).map(product => (
                    <StaggerItem key={product.id} className="min-w-0"><ProductCard product={product} /></StaggerItem>
                  ))}
                </StaggerGroup>
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="min-h-10 px-3 py-2 rounded-lg border border-hairline font-body text-sm text-ink hover:bg-surface-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      السابق
                    </button>
                    <span className="font-body text-sm text-ink-muted">
                      الصفحة {page} من {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="min-h-10 px-3 py-2 rounded-lg border border-hairline font-body text-sm text-ink hover:bg-surface-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      التالي
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter bottom sheet */}
      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent side="bottom" dir="rtl" className="store-overlay max-h-[85dvh] overflow-y-auto rounded-t-3xl p-4 lg:hidden">
            <SheetTitle className="pe-10 text-base font-bold">الفلاتر</SheetTitle>
            {FiltersContent}
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full mt-6 py-3 rounded-full bg-brand-primary text-white font-sans font-bold"
            >
              عرض النتائج ({filtered.length})
            </button>
        </SheetContent>
      </Sheet>
    </StoreLayout>
  )
}

export default function LaptopsPage() {
  return (
    <Suspense fallback={null}>
      <LaptopsContent />
    </Suspense>
  )
}
