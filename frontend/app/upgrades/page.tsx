import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, HardDrive, MemoryStick } from 'lucide-react'
import StoreBreadcrumbs from '@/components/store-breadcrumbs'
import StoreLayout from '@/components/store-layout'

const WHATSAPP_NUMBER = '201060169569'

const PARTS = [
  { title: 'رامات اللابتوب', type: 'RAM', description: 'رامات DDR4 وDDR5 بسعات مختلفة. ابعت موديل جهازك عشان نحدد النوع المناسب والسعر.', image: '/products/ram-upgrade.webp', icon: MemoryStick },
  { title: 'هارد HDD', type: 'HDD', description: 'هاردات HDD بمقاسات وسعات مختلفة. اسألنا عن المتاح والتوافق مع جهازك.', image: '/products/hdd-upgrade.webp', icon: HardDrive },
  { title: 'وحدات SSD', type: 'SSD', description: 'وحدات SSD SATA وNVMe لسرعة تشغيل أعلى. ابعت موديل اللابتوب لمعرفة الاختيار والسعر.', image: '/products/ssd-upgrade.webp', icon: HardDrive },
]

function quoteLink(type: string) {
  const message = `السلام عليكم، محتاج أعرف سعر ${type}. موديل اللابتوب: `
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export const metadata = {
  title: 'رامات وهاردات وSSD للابتوب - الحسين لابتوب',
  description: 'اسأل عن أسعار رامات اللابتوب ووحدات HDD وSSD المتاحة والتوافق عبر واتساب.',
}

export default function UpgradesPage() {
  return (
    <StoreLayout>
      <main className="page-frame py-8 sm:py-12">
        <StoreBreadcrumbs current="الرامات والهاردات" />
        <header className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-2 font-body text-sm font-bold text-brand-primary">قطع وترقيات اللابتوب</p>
          <h1 className="page-title mb-3">رامات وهاردات وSSD</h1>
          <p className="font-body leading-7 text-ink-muted">الأسعار والتوافر بيتغيروا. ابعت موديل جهازك على واتساب عشان نأكد التوافق والسعر الحالي.</p>
        </header>
        <section aria-label="قطع وترقيات اللابتوب" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PARTS.map(part => {
            const Icon = part.icon
            return (
              <article key={part.type} className="overflow-hidden rounded-2xl border border-hairline bg-surface-1">
                <div className="relative aspect-[4/3] bg-surface-2">
                  <Image src={part.image} alt={part.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-contain p-5" />
                </div>
                <div className="p-5">
                  <div className="mb-3 flex items-center gap-2"><Icon aria-hidden="true" className="size-5 text-brand-primary" /><h2 className="font-sans text-xl font-extrabold text-ink">{part.title}</h2></div>
                  <p className="mb-5 min-h-14 font-body text-sm leading-7 text-ink-muted">{part.description}</p>
                  <Link href={quoteLink(part.type)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 font-body font-bold text-white transition hover:brightness-105">اسأل عن السعر على واتساب <ArrowLeft aria-hidden="true" className="size-4" /></Link>
                </div>
              </article>
            )
          })}
        </section>
      </main>
    </StoreLayout>
  )
}
