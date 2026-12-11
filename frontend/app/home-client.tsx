'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import StoreLayout from '@/components/store-layout'
import HeroSection from '@/components/Hero/HeroSection'
import CategoryRow from '@/components/CategoryRow/CategoryRow'
import ProductSection from '@/components/ProductSection/ProductSection'
import FeatureTicker from '@/components/home/feature-ticker'
import InstallmentBanner, { PerksStrip } from '@/components/home/installment-banner'
import InstallmentBrandsBar from '@/components/home/installment-brands-bar'
import TrustSection from '@/components/home/trust-section'
import PromoBannerGrid from '@/components/home/promo-banner-grid'
import Reveal from '@/components/home/reveal'
import TopAnnouncementBar from '@/components/home/top-announcement-bar'
import { api } from '@/lib/api'
import type { Accessory, Product } from '@/lib/types'

// The 8 dashboard accessory-style categories, in the exact homepage display
// order requested. "laptops" is handled separately below since every
// Product in this store is a laptop by model design (cpu/gpu/ram/storage
// fields), so that row always shows the full catalog rather than only
// products explicitly tagged homeSection: 'laptops'.
const ACCESSORY_SECTIONS = [
  'bags',
  'storage',
  'ram',
  'monitors',
  'batteries',
  'chargers',
  'keyboards',
] as const

type AccessorySectionKey = (typeof ACCESSORY_SECTIONS)[number]

const SECTION_LABELS: Record<AccessorySectionKey | 'laptops', string> = {
  laptops: 'لابتوبات',
  bags: 'شنط',
  ram: 'رامات',
  storage: 'هاردات',
  batteries: 'بطاريات',
  chargers: 'شواحن',
  monitors: 'شاشات',
  keyboards: 'كيبوردات',
}

export default function HomeClient() {
  const [dbProducts, setDbProducts] = useState<Product[]>([])
  const [accessories, setAccessories] = useState<Accessory[]>([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [completeCatalog, setCompleteCatalog] = useState({ laptops: false, accessories: false })
  const [featured, setFeatured] = useState('new')

  useEffect(() => {
    let cancelled = false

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
        if (!cancelled) {
          setDbProducts(all)
          setCompleteCatalog(current => ({ ...current, laptops: true }))
        }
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
        if (!cancelled) {
          setAccessories(all)
          setCompleteCatalog(current => ({ ...current, accessories: true }))
        }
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
        storage: [],
        ram: [],
        monitors: [],
        batteries: [],
        chargers: [],
        keyboards: [],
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

  const featuredOptions = [
    { id: 'new', title: 'وصل حديثاً', products: allLaptopsNewestFirst },
    { id: 'popular', title: 'الأكثر مبيعاً', products: bestSellers },
    { id: 'offers', title: 'عروض خاصة', products: specialOffers },
  ].filter(option => option.id === 'new' || option.products.length > 0)
  const currentFeatured = featuredOptions.find(option => option.id === featured) ?? featuredOptions[0]
  const counts = {
    ...(completeCatalog.laptops && { laptops: allLaptopsNewestFirst.length }),
    ...(completeCatalog.accessories && Object.fromEntries(ACCESSORY_SECTIONS.map(key => [key, sectionProducts[key].length]))),
  }
  const categoryPhotos = {
    laptops: allLaptopsNewestFirst.find(product => product.photos?.[0])?.photos[0],
    ...Object.fromEntries(ACCESSORY_SECTIONS.map(key => [
      key, sectionProducts[key].find(product => product.photos?.[0])?.photos[0],
    ])),
  }

  return (
    <StoreLayout cinematicHome>
      <HeroSection />
      <div className="store-content">
      <div id="home-categories" className="scroll-mt-44">
        <CategoryRow counts={counts} photos={categoryPhotos} />
      </div>
      <Reveal><TopAnnouncementBar /></Reveal>
      <Reveal><InstallmentBrandsBar /></Reveal>

      <ProductSection
        id="section-new-arrivals"
        title="المنتجات المميزة"
        sectionKey="new-arrivals"
        categorySlug="laptops"
        products={currentFeatured.products}
        loading={productsLoading}
        controls={featuredOptions.length > 1 && (
          <div className="store-tabs" role="group" aria-label="تصفية المنتجات المميزة">
            {featuredOptions.map(option => (
              <button key={option.id} type="button" aria-pressed={currentFeatured.id === option.id} onClick={() => setFeatured(option.id)}>
                {currentFeatured.id === option.id && <motion.span layoutId="featured-selection" transition={{ duration: 0.25 }} />}
                {option.title}
              </button>
            ))}
          </div>
        )}
      />

      <PromoBannerGrid />

      <ProductSection
        id="section-laptops"
        title={SECTION_LABELS.laptops}
        sectionKey="laptops"
        categorySlug="laptops"
        products={allLaptopsNewestFirst}
        loading={productsLoading}
      />

      <TrustSection />

      <Reveal><FeatureTicker /></Reveal>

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

      <Reveal><PerksStrip /></Reveal>
      </div>
    </StoreLayout>
  )
}
