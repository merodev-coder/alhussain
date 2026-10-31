'use client'

import React, { useEffect, useMemo, useState } from 'react'
import StoreLayout from '@/components/store-layout'
import HeroSection from '@/components/Hero/HeroSection'
import CategoryRow from '@/components/CategoryRow/CategoryRow'
import ProductSection from '@/components/ProductSection/ProductSection'
import FeatureTicker from '@/components/home/feature-ticker'
import InstallmentBanner, { PerksStrip } from '@/components/home/installment-banner'
import InstallmentBrandsBar from '@/components/home/installment-brands-bar'
import TrustSection from '@/components/home/trust-section'
import PromoBannerGrid from '@/components/home/promo-banner-grid'
import { api } from '@/lib/api'
import type { Accessory, HeroSlide, Product } from '@/lib/types'

// The 8 dashboard accessory-style categories, in the exact homepage display
// order requested. "laptops" is handled separately below since every
// Product in this store is a laptop by model design (cpu/gpu/ram/storage
// fields), so that row always shows the full catalog rather than only
// products explicitly tagged homeSection: 'laptops'.
const ACCESSORY_SECTIONS = [
  'bags',
  'mice',
  'storage',
  'ram',
  'monitors',
  'batteries',
  'chargers',
  'keyboards',
  'cables',
] as const

type AccessorySectionKey = (typeof ACCESSORY_SECTIONS)[number]

const SECTION_LABELS: Record<AccessorySectionKey | 'laptops', string> = {
  laptops: 'لابتوبات',
  bags: 'شنط',
  mice: 'ماوسات',
  ram: 'رامات',
  storage: 'هاردات',
  batteries: 'بطاريات',
  chargers: 'شواحن',
  monitors: 'شاشات',
  keyboards: 'كيبوردات',
  cables: 'كابلات الشواحن',
}

export default function HomeClient() {
  const [slides, setSlides] = useState<HeroSlide[]>([])
  const [dbProducts, setDbProducts] = useState<Product[]>([])
  const [accessories, setAccessories] = useState<Accessory[]>([])
  const [productsLoading, setProductsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    api.get_hero_slides().then(setSlides).catch(() => {})

    // The backend caps `limit` at 100 per page, so a single call can silently
    // truncate the catalog once the store has more than 100 products. Walk
    // every page and merge, so every homepage row is always computed against
    // the full product list — with 80+ laptops in the store this matters.
    async function fetchAllProducts() {
      const PAGE_SIZE = 100
      try {
        const first = await api.get_products('', 1, PAGE_SIZE)
        const firstItems = Array.isArray(first) ? first : first.items || []
        const totalPages = Array.isArray(first) ? 1 : first.pages || 1

        // Paint the rows as soon as the first page arrives; the rest streams in after.
        if (!cancelled) {
          setDbProducts(firstItems)
          setProductsLoading(false)
        }

        let all = firstItems
        if (totalPages > 1) {
          const rest = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) => api.get_products('', i + 2, PAGE_SIZE))
          )
          for (const r of rest) {
            all = all.concat(Array.isArray(r) ? r : r.items || [])
          }
        }
        if (!cancelled) setDbProducts(all)
      } catch {
        // keep whatever we have; sections that end up empty simply hide themselves
      }
    }

    // Accessory-style categories (bags, mice, ram, storage, batteries,
    // chargers, monitors) live on the Accessory model, tagged with a
    // matching homeSection — walk all pages the same way as products.
    async function fetchAllAccessories() {
      const PAGE_SIZE = 200 // the whole accessories catalog in one request
      try {
        const first = await api.get_accessories('', 1, PAGE_SIZE)
        const firstItems = Array.isArray(first) ? first : first.items || []
        const totalPages = Array.isArray(first) ? 1 : first.pages || 1

        if (!cancelled) setAccessories(firstItems)

        let all = firstItems
        if (totalPages > 1) {
          const rest = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) => api.get_accessories('', i + 2, PAGE_SIZE))
          )
          for (const r of rest) {
            all = all.concat(Array.isArray(r) ? r : r.items || [])
          }
        }
        if (!cancelled) setAccessories(all)
      } catch {
        // keep whatever we have; sections that end up empty simply hide themselves
      }
    }

    Promise.all([fetchAllProducts(), fetchAllAccessories()]).finally(() => {
      if (!cancelled) setProductsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const visibleProducts = useMemo(
    () => dbProducts.filter(p => p.visible !== false),
    [dbProducts]
  )

  const visibleAccessories = useMemo(
    () => accessories.filter(a => a.visible !== false),
    [accessories]
  )

  // The 7 accessory-style rows: only accessories explicitly assigned to that
  // homeSection by the admin (a mouse shouldn't show up under "شواحن", etc).
  const sectionProducts = useMemo(() => {
    return ACCESSORY_SECTIONS.reduce<Record<AccessorySectionKey, Accessory[]>>(
      (sections, section) => {
        sections[section] = visibleAccessories.filter(item => item.homeSection === section)
        return sections
      },
      {
        bags: [],
        mice: [],
        storage: [],
        ram: [],
        monitors: [],
        batteries: [],
        chargers: [],
        keyboards: [],
        cables: [],
      }
    )
  }, [visibleAccessories])

  // Every Product in this store is a laptop by model design (cpu/gpu/ram/
  // storage fields baked into the schema), so "لابتوبات" and "وصل حديثاً"
  // always show the full catalog — every laptop the admin has ever added —
  // regardless of the homeSection each product happens to be tagged with.
  // "الأكثر مبيعاً" and "أحدث العروض" are the two rows the admin actually
  // curates: a product only appears there once explicitly assigned to that
  // homeSection from the dashboard, and shows only there for that purpose
  // (not as a filter on the other two, which always include everything).
  const allLaptopsNewestFirst = useMemo(() => {
    return [...visibleProducts].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    )
  }, [visibleProducts])

  const bestSellers = useMemo(
    () => visibleProducts.filter(p => p.homeSection === 'best_sellers'),
    [visibleProducts]
  )

  const specialOffers = useMemo(
    () => visibleProducts.filter(p => p.homeSection === 'special_offers'),
    [visibleProducts]
  )

  return (
    <StoreLayout showTopBar>
      <HeroSection slides={slides} />
      <CategoryRow />
      <InstallmentBrandsBar />

      <ProductSection
        id="section-laptops"
        title={SECTION_LABELS.laptops}
        sectionKey="laptops"
        categorySlug="laptops"
        products={allLaptopsNewestFirst}
        loading={productsLoading}
      />

      <ProductSection
        id="section-new-arrivals"
        title="وصل حديثاً"
        sectionKey="new-arrivals"
        categorySlug="laptops"
        products={allLaptopsNewestFirst}
        loading={productsLoading}
      />

      <PromoBannerGrid />

      <ProductSection
        id="section-best-sellers"
        title="الأكثر مبيعاً"
        sectionKey="best-sellers"
        categorySlug="laptops"
        products={bestSellers}
        loading={productsLoading}
      />

      <ProductSection
        id="section-special-offers"
        title="أحدث العروض"
        sectionKey="special-offers"
        categorySlug="laptops"
        products={specialOffers}
        loading={productsLoading}
      />

      <TrustSection />

      <FeatureTicker />

      <ProductSection
        id="section-chargers"
        title={SECTION_LABELS.chargers}
        sectionKey="chargers"
        categorySlug="chargers"
        products={sectionProducts.chargers}
        loading={productsLoading}
      />

      <InstallmentBanner />

      <ProductSection
        id="section-bags"
        title={SECTION_LABELS.bags}
        sectionKey="bags"
        categorySlug="bags"
        products={sectionProducts.bags}
        loading={productsLoading}
      />

      <ProductSection
        id="section-mice"
        title={SECTION_LABELS.mice}
        sectionKey="mice"
        categorySlug="mice"
        products={sectionProducts.mice}
        loading={productsLoading}
      />

      <ProductSection
        id="section-storage"
        title={SECTION_LABELS.storage}
        sectionKey="storage"
        categorySlug="storage"
        products={sectionProducts.storage}
        loading={productsLoading}
      />

      <ProductSection
        id="section-ram"
        title={SECTION_LABELS.ram}
        sectionKey="ram"
        categorySlug="ram"
        products={sectionProducts.ram}
        loading={productsLoading}
      />

      <ProductSection
        id="section-monitors"
        title={SECTION_LABELS.monitors}
        sectionKey="monitors"
        categorySlug="monitors"
        products={sectionProducts.monitors}
        loading={productsLoading}
      />

      <ProductSection
        id="section-batteries"
        title={SECTION_LABELS.batteries}
        sectionKey="batteries"
        categorySlug="batteries"
        products={sectionProducts.batteries}
        loading={productsLoading}
      />

      <ProductSection
        id="section-keyboards"
        title={SECTION_LABELS.keyboards}
        sectionKey="keyboards"
        categorySlug="keyboards"
        products={sectionProducts.keyboards}
        loading={productsLoading}
      />

      <ProductSection
        id="section-cables"
        title={SECTION_LABELS.cables}
        sectionKey="cables"
        categorySlug="cables"
        products={sectionProducts.cables}
        loading={productsLoading}
      />

      <PerksStrip />
    </StoreLayout>
  )
}
