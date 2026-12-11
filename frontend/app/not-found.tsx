import Link from 'next/link'
import { ArrowLeft, SearchX } from 'lucide-react'
import StoreLayout from '@/components/store-layout'

export default function NotFound() {
  return (
    <StoreLayout>
      <section className="page-frame grid min-h-[52dvh] content-center justify-items-start gap-4 py-12">
        <SearchX className="size-9 text-brand-primary" aria-hidden="true" />
        <h1 className="page-title">الصفحة غير موجودة</h1>
        <p className="text-ink-muted">يمكنك العودة إلى المتجر أو متابعة تصفح اللابتوبات.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="action-link">العودة للرئيسية <ArrowLeft size={15} aria-hidden="true" /></Link>
          <Link href="/laptops" className="action-link">تصفح اللابتوبات</Link>
        </div>
      </section>
    </StoreLayout>
  )
}
