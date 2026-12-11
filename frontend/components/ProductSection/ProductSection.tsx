'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { Accessory, Product } from '@/lib/types'
import { getCategoryHref } from '@/lib/category-routes'
import ProductCard from './ProductCard'
import ProductCardSkeleton from './ProductCardSkeleton'
import Reveal from '@/components/home/reveal'

interface ProductSectionProps {
  id: string
  title: string
  sectionKey: string
  /**
   * The homeSection this row represents. `/laptops` currently lists every
   * Product regardless of category (it predates the 8-category split), so
   * this doesn't filter the destination page yet — it's threaded through so
   * that if `/laptops` later adds a `?homeSection=` filter, every section's
   * "View All" link starts targeting the right subset with no further changes.
   */
  categorySlug?: string
  products: (Product | Accessory)[]
  loading?: boolean
}

// Home-page rows are a fixed, NON-scrolling grid showing only the first few
// products — nothing scrolls sideways, so the page never "sticks" while you
// scroll down. The rest are one tap away via "عرض الكل".
const MAX_VISIBLE = 10
const SKELETON_COUNT = 5
const GRID_CLASSES = 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5'

export default function ProductSection({
  id,
  title,
  sectionKey,
  categorySlug,
  products,
  loading = false,
}: ProductSectionProps) {
  // While the initial fetch is in flight, show a skeleton placeholder — never mock data.
  // Once loaded, a section with 0 products is hidden entirely.
  if (!loading && (!products || products.length === 0)) {
    return null
  }

  const viewAllLink = getCategoryHref(categorySlug || sectionKey)
  const visibleProducts = products.slice(0, MAX_VISIBLE)
  const hasMore = products.length > MAX_VISIBLE

  return (
    <section id={id} className="w-full py-7 sm:py-11 scroll-mt-36">
      <div className="page-frame">
        {/* Section header */}
        <Reveal className="section-heading">
          <div>
            <h2 className="font-sans font-extrabold text-xl sm:text-2xl lg:text-3xl text-ink tracking-tight">
              {title}
            </h2>
            <div className="h-1 w-14 rounded-full bg-brand-primary mt-2" />
          </div>

          {!loading && visibleProducts.length > 0 && (
            <Link
              href={viewAllLink}
              className="shrink-0 inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-bold text-brand-primary hover:text-brand-primary/80 transition-colors border border-brand-primary/30 hover:border-brand-primary/60 px-3 sm:px-4 py-2.5 rounded-lg"
            >
              <span>عرض الكل</span>
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>
          )}
        </Reveal>

        {loading ? (
          <div className={GRID_CLASSES}>
            {Array.from({ length: SKELETON_COUNT }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : (
          <Reveal amount={0.08}>
            <div className={GRID_CLASSES}>
              {visibleProducts.map(product => (
                <ProductCard key={`${sectionKey}-${product.id}`} product={product} />
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
