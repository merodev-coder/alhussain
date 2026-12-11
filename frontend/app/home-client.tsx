'use client'

import { Fragment, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import StoreLayout from '@/components/store-layout'
import HeroSection from '@/components/Hero/HeroSection'
import CategoryRow from '@/components/CategoryRow/CategoryRow'
import ProductSection from '@/components/ProductSection/ProductSection'
import FeatureTicker from '@/components/home/feature-ticker'
import InstallmentBanner, { PerksStrip } from '@/components/home/installment-banner'
import TrustSection from '@/components/home/trust-section'
import Reveal from '@/components/home/reveal'
import TopAnnouncementBar from '@/components/home/top-announcement-bar'
import { useHomeCatalog } from '@/lib/use-home-catalog'
import type { Accessory, CategoryRecord } from '@/lib/types'

const ACCESSORY_SECTIONS = [
  { slug: 'chargers', title: 'شواحن' },
  { slug: 'bags', title: 'شنط' },
  { slug: 'storage', title: 'هاردات' },
  { slug: 'ram', title: 'رامات' },
  { slug: 'monitors', title: 'شاشات' },
  { slug: 'batteries', title: 'بطاريات' },
  { slug: 'keyboards', title: 'كيبوردات' },
] as const

const FEATURED_OPTIONS = [
  { id: 'new', title: 'وصل حديثاً' },
  { id: 'popular', title: 'الأكثر مبيعاً', section: 'best_sellers' },
  { id: 'offers', title: 'عروض خاصة', section: 'special_offers' },
] as const

export default function HomeClient() {
  const { laptops, accessories, loading } = useHomeCatalog()
  const [featured, setFeatured] = useState<(typeof FEATURED_OPTIONS)[number]['id']>('new')

  const { newest, featuredOptions } = useMemo(() => {
    const visible = laptops.items.filter(product => product.visible !== false)
    const newest = [...visible].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
    )
    const featuredOptions = FEATURED_OPTIONS.map(option => ({
      ...option,
      products: 'section' in option
        ? visible.filter(product => product.homeSection === option.section)
        : newest,
    })).filter(option => option.id === 'new' || option.products.length > 0)
    return { newest, featuredOptions }
  }, [laptops.items])

  const sections = useMemo(() => {
    const grouped = new Map<string, Accessory[]>()
    for (const item of accessories.items) {
      if (item.visible === false || !item.homeSection) continue
      const group = grouped.get(item.homeSection)
      if (group) group.push(item)
      else grouped.set(item.homeSection, [item])
    }
    return ACCESSORY_SECTIONS.map(section => ({
      ...section,
      products: grouped.get(section.slug) ?? [],
    }))
  }, [accessories.items])

  const currentFeatured = featuredOptions.find(option => option.id === featured) ?? featuredOptions[0]
  const counts: Partial<Record<CategoryRecord['slug'], number>> = {}
  const photos: Partial<Record<CategoryRecord['slug'], string>> = {}
  if (laptops.complete) counts.laptops = newest.length
  photos.laptops = newest.find(product => product.photos?.[0])?.photos[0]
  for (const { slug, products } of sections) {
    if (accessories.complete) counts[slug] = products.length
    photos[slug] = products.find(product => product.photos?.[0])?.photos[0]
  }

  return (
    <StoreLayout cinematicHome>
      <HeroSection />
      <div className="store-content">
        <div id="home-categories" className="scroll-mt-44">
          <CategoryRow counts={counts} photos={photos} />
        </div>
        <Reveal><TopAnnouncementBar /></Reveal>

        <ProductSection
          id="section-new-arrivals"
          title="المنتجات المميزة"
          categorySlug="laptops"
          products={currentFeatured.products}
          loading={loading}
          controls={featuredOptions.length > 1 && (
            <div className="store-tabs" role="group" aria-label="تصفية المنتجات المميزة">
              {featuredOptions.map(option => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={currentFeatured.id === option.id}
                  onClick={() => setFeatured(option.id)}
                >
                  {currentFeatured.id === option.id && (
                    <motion.span layoutId="featured-selection" transition={{ duration: 0.25 }} />
                  )}
                  {option.title}
                </button>
              ))}
            </div>
          )}
        />

        <ProductSection
          id="section-laptops"
          title="لابتوبات"
          categorySlug="laptops"
          products={newest}
          loading={loading}
        />
        <TrustSection />
        <Reveal><FeatureTicker /></Reveal>

        {sections.map(({ slug, title, products }) => (
          <Fragment key={slug}>
            <ProductSection
              id={`section-${slug}`}
              title={title}
              categorySlug={slug}
              products={products}
              loading={loading}
            />
            {slug === 'chargers' && <InstallmentBanner />}
          </Fragment>
        ))}

        <Reveal><PerksStrip /></Reveal>
      </div>
    </StoreLayout>
  )
}
