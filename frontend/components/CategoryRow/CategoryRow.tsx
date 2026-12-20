'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from '@/components/catalog-image'
import {
  ArrowLeft,
  Laptop,
  Briefcase,
  BatteryCharging,
  Plug,
  Monitor,
  Keyboard,
  type LucideIcon,
} from 'lucide-react'
import type { CategoryRecord } from '@/lib/types'
import { getCategoryHref } from '@/lib/category-routes'
import { api } from '@/lib/api'
import { StaggerGroup, StaggerItem } from '@/components/home/stagger'

const ICON_BY_SLUG: Record<string, LucideIcon> = {
  laptops: Laptop,
  bags: Briefcase,
  batteries: BatteryCharging,
  chargers: Plug,
  monitors: Monitor,
  keyboards: Keyboard,
}

export default function CategoryRow({ counts, photos }: {
  counts: Partial<Record<CategoryRecord['slug'], number>>
  photos: Partial<Record<CategoryRecord['slug'], string>>
}) {
  const [records, setRecords] = useState<CategoryRecord[] | null>(null)

  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    api
      .get_categories()
      .then(data => { if (active) setRecords(Array.isArray(data) ? data : []) })
      .catch(() => {
        if (!active) return
        setFailed(true)
        setRecords([])
      })
    return () => { active = false }
  }, [])

  const categories = records ? [...records].filter(category => category.slug !== 'ram' && category.slug !== 'storage').sort((a, b) => a.order - b.order) : null

  return (
    <section className="store-section category-section" aria-labelledby="category-title">
      <div className="page-frame">
        <div className="section-heading"><h2 id="category-title">تصفح الأقسام</h2></div>
        {records === null ? (
          <div className="category-grid" role="status" aria-label="جارٍ تحميل الأقسام">
            {Array.from({ length: 4 }, (_, index) => <div key={index} className="category-tile store-skeleton" />)}
          </div>
        ) : !categories?.length ? (
          <p className="store-empty">{failed ? 'تعذّر تحميل الأقسام حاليًا.' : 'لا توجد أقسام متاحة حاليًا.'}</p>
        ) : (
          <StaggerGroup className="category-grid" staggerDelay={0.07} amount={0.08}>
            {categories.map(category => {
              const Icon = ICON_BY_SLUG[category.slug] || Laptop
              const count = counts[category.slug]
              const photo = category.image || photos[category.slug]
              return (
                <StaggerItem key={category.id}>
                  <Link href={getCategoryHref(category.slug)} className="category-tile">
                    <div className="category-copy">
                      <h3>{category.name}</h3>
                      {count !== undefined && <span>عدد المنتجات: {count.toLocaleString('ar-EG')}</span>}
                      <span className="category-arrow" aria-hidden="true"><ArrowLeft size={16} /></span>
                    </div>
                    <div className="category-art" aria-hidden="true">
                      {photo ? (
                        <Image src={photo} alt="" fill sizes="(max-width: 480px) 130px, 170px" className="object-contain p-1" />
                      ) : <Icon size={48} strokeWidth={1.35} />}
                    </div>
                  </Link>
                </StaggerItem>
              )
            })}
          </StaggerGroup>
        )}
      </div>
    </section>
  )
}
