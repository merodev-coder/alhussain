'use client'

import Link from 'next/link'
import BrandLogo from '@/components/brand-logo'
import { STORE_LOCATION_LABEL, STORE_LOCATION_URL } from '@/lib/store-location'
import { Phone, MapPin, Mail, ArrowUp, ShieldCheck, ArrowLeft } from 'lucide-react'

const QUICK_LINKS = [
  { href: '/', label: 'الرئيسية' },
  { href: '/laptops', label: 'اللابتوبات' },
  { href: '/accessories', label: 'الإكسسوارات' },
  { href: '/upgrades', label: 'رامات وهاردات وSSD' },
  { href: '/pricelist', label: 'قائمة الأسعار' },
  { href: '/about', label: 'من نحن' },
]

const CATEGORY_LINKS = [
  { href: '/category/bags', label: 'الشنط والحقائب' },
  { href: '/category/monitors', label: 'الشاشات' },
  { href: '/category/chargers', label: 'الشواحن' },
  { href: '/category/storage', label: 'وحدات التخزين' },
]

const WHATSAPP_ICON_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'

function scrollToTop() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
}

export default function Footer() {
  return (
    <footer className="footer-root store-footer relative overflow-hidden bg-inverse-canvas text-white">
      {/* CTA band */}
      <div className="relative border-b border-white/10">
        <div className="page-frame py-8 sm:py-10">
          <div className="footer-cta flex flex-col sm:flex-row items-center justify-between gap-5 rounded-3xl border border-white/15 bg-white/5 px-6 py-6 sm:px-10 sm:py-8">
            <div className="text-center sm:text-right">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary/15 text-[#8ee5d2] border border-white/15 text-xs font-bold mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>استيراد مباشر — ضمان حقيقي</span>
              </div>
              <h3 className="font-sans font-extrabold text-xl sm:text-2xl text-white">
                محتار تختار أي جهاز؟ 
              </h3>
            </div>
            <a
              href="https://wa.me/201060169569"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-cta-btn shrink-0 inline-flex items-center gap-2 rounded-2xl bg-brand-primary px-6 py-3.5 font-sans font-bold text-white shadow-lg transition-all duration-300 hover:brightness-110 hover:-translate-y-0.5 active:scale-95"
            >
              <span>تواصل معنا على واتساب</span>
              <ArrowLeft className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="relative page-frame py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_.85fr_.9fr_1.05fr] lg:gap-10">
          {/* Brand */}
          <div className="flex flex-col gap-4">
              <BrandLogo darkSurface className="w-48 max-w-full" />
            <p className="font-body text-sm text-white/75 leading-relaxed">
              متخصصون في استيراد وبيع أجهزة اللاب توب الأصلية بأفضل الأسعار في مصر. خدمة ما بعد البيع وضمان على جميع المنتجات.
            </p>
            <div className="flex items-center gap-3 mt-2">
              <a
                href="https://wa.me/201060169569"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب"
                className="footer-social-icon flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-all duration-300 hover:bg-[#25D366] hover:-translate-y-1 hover:rotate-6"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" xmlns="http://www.w3.org/2000/svg">
                  <path d={WHATSAPP_ICON_PATH} />
                </svg>
              </a>
              <a
                href="https://web.facebook.com/ShrktAlhsyn/?locale=ar_AR&_rdc=1&_rdr#"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="فيسبوك"
                className="footer-social-icon flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-all duration-300 hover:bg-brand-primary hover:-translate-y-1 hover:rotate-6"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" xmlns="http://www.w3.org/2000/svg">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-sans font-bold text-white mb-4 relative inline-block">
              روابط سريعة
              <span className="absolute -bottom-2 right-0 h-0.5 w-8 rounded-full bg-brand-primary" />
            </h3>
            <ul className="space-y-2 mt-3">
              {QUICK_LINKS.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="footer-link group inline-flex items-center gap-1.5 font-body text-sm text-white/75 hover:text-[#8ee5d2] transition-colors"
                  >
                    <span className="h-1 w-1 rounded-full bg-brand-primary/0 transition-all duration-300 group-hover:bg-brand-primary group-hover:w-2.5" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="أقسام المنتجات">
            <h3 className="mb-5 font-sans font-bold text-white">أقسام المنتجات</h3>
            <ul className="space-y-2">
              {CATEGORY_LINKS.map(link => (
                <li key={link.href}><Link href={link.href} className="text-sm text-white/75 hover:text-white">{link.label}</Link></li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="font-sans font-bold text-white mb-4 relative inline-block">
              تواصل معنا
              <span className="absolute -bottom-2 right-0 h-0.5 w-8 rounded-full bg-brand-primary" />
            </h3>
            <ul className="space-y-3 mt-3">
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-brand-primary mt-0.5 shrink-0" />
                <a href="tel:+201060169569" dir="ltr" className="font-body text-sm text-white/75 hover:text-white">01060169569</a>
              </li>
              <li className="flex items-start gap-2">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#25D366] mt-0.5 shrink-0 fill-[#25D366]" xmlns="http://www.w3.org/2000/svg">
                  <path d={WHATSAPP_ICON_PATH} />
                </svg>
                <a href="https://wa.me/201060169569" className="font-body text-sm text-white/75 hover:text-[#25D366] transition-colors">
                  واتساب: 01060169569                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-primary mt-0.5 shrink-0" />
                <a href={STORE_LOCATION_URL} target="_blank" rel="noopener noreferrer" className="font-body text-sm text-white/75 underline-offset-4 hover:text-white hover:underline">{STORE_LOCATION_LABEL}</a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-brand-primary mt-0.5 shrink-0" />
                <a href="mailto:elhusseinlaptop@gmail.com" className="min-w-0 break-all font-body text-sm text-white/75 hover:text-white">elhusseinlaptop@gmail.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-body text-xs text-white/40">
            © {new Date().getFullYear()} الحسين للاب توب. جميع الحقوق محفوظة.
          </p>
          <p className="font-body text-xs text-white/40">
            استيراد أجهزة لاب توب أصلية بأفضل الأسعار
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="العودة لأعلى الصفحة"
            className="footer-top-button grid size-11 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            <ArrowUp className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

    </footer>
  )
}
