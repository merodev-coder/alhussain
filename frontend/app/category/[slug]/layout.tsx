import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { CATEGORY_PAGE_META, CATEGORY_PAGE_SLUGS, type CategoryPageSlug } from '@/lib/category-routes'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  if (!(CATEGORY_PAGE_SLUGS as readonly string[]).includes(slug)) {
    return { robots: { index: false } }
  }

  const { title, description } = CATEGORY_PAGE_META[slug as CategoryPageSlug]
  return {
    title: `${title} | الحسين للاب توب`,
    description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title, description, url: `/category/${slug}` },
  }
}

export default function CategoryLayout({ children }: { children: ReactNode }) {
  return children
}
