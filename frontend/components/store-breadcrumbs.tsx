import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function StoreBreadcrumbs({ current, parent }: {
  current: string
  parent?: { label: string; href: string }
}) {
  return (
    <nav className="store-breadcrumb" aria-label="مسار التصفح">
      <Link href="/">الرئيسية</Link>
      <ChevronLeft aria-hidden="true" size={14} />
      {parent && <><Link href={parent.href}>{parent.label}</Link><ChevronLeft aria-hidden="true" size={14} /></>}
      <span className="min-w-0 break-words" aria-current="page"><bdi>{current}</bdi></span>
    </nav>
  )
}
