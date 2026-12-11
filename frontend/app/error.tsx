'use client'

import Link from 'next/link'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="page-frame grid min-h-[55dvh] content-center justify-items-start gap-4 py-12">
      <h1 className="page-title">تعذّر تحميل الصفحة</h1>
      <p role="status" className="text-ink-muted">حاول مرة أخرى بعد التحقق من الاتصال.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="action-link">إعادة المحاولة</button>
        <Link href="/" className="action-link">العودة للرئيسية</Link>
      </div>
    </main>
  )
}
