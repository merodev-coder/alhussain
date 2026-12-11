import type { Metadata } from 'next'
import type { Product } from '@/lib/types'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const fallback = { title: 'تفاصيل اللابتوب | الحسين للاب توب' }
  if (!id || id === 'undefined') return fallback

  try {
    const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
    const response = await fetch(api + '/api/products/' + encodeURIComponent(id), {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(1600),
    })
    if (!response.ok) return fallback
    const product: Product = await response.json()
    if (!product.name || product.visible === false) return { ...fallback, robots: { index: false } }
    const title = product.name + ' | الحسين للاب توب'
    const description = product.description?.trim().slice(0, 160) || [product.cpu, product.ram, product.storage].filter(Boolean).join('، ')
    const url = '/laptops/' + encodeURIComponent(id)
    const photo = product.photos?.[0]
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: { title, description, url, images: photo ? [{ url: photo, alt: product.name }] : undefined },
    }
  } catch {
    return fallback
  }
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children
}
