'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import BrandLogo from '@/components/brand-logo'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion, useScroll, useMotionValueEvent } from 'framer-motion'
import { ArrowLeft, LayoutList, Loader2, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useCart } from '@/lib/cart-context'
import { api } from '@/lib/api'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'
import { easeOut, feedbackSpring, panelTransition } from '@/lib/motion-presets'
import type { Product } from '@/lib/types'

const links = [
  { href: '/', label: 'الرئيسية' },
  { href: '/laptops', label: 'اللابتوبات' },
  { href: '/accessories', label: 'الإكسسوارات' },
  { href: '/upgrades', label: 'رامات وهاردات' },
  { href: '/price-list', label: 'قائمة الأسعار' },
  { href: '/about', label: 'عن المتجر والضمان' },
]

const navbarEntrance = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { delay: 0.08, duration: 0.58, ease: easeOut } },
}

export default function Navbar({ cinematicHome = false }: { cinematicHome?: boolean }) {
  const pathname = usePathname()
  const router = useRouter()
  const { count, openCart } = useCart()
  const reduceMotion = useReducedMotion()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [results, setResults] = useState<Product[]>([])
  const [searchState, setSearchState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const resultPanel = useRef<HTMLDivElement>(null)
  const search = query.trim()

  useMotionValueEvent(scrollY, 'change', position => setScrolled(position > 8))

  useEffect(() => {
    if (!search || !searchOpen) return
    let active = true
    const timer = window.setTimeout(async () => {
      try {
        const response = await api.get_products(search, 1, 6)
        if (!active) return
        setResults((Array.isArray(response) ? response : response.items || []).filter(product => product.visible !== false))
        setSearchState('ready')
      } catch {
        if (active) setSearchState('error')
      }
    }, 300)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search, searchOpen])

  useEffect(() => {
    if (!searchOpen) return
    const onOutside = (event: PointerEvent) => {
      if (!form.current?.contains(event.target as Node)) setSearchOpen(false)
    }
    document.addEventListener('pointerdown', onOutside)
    return () => document.removeEventListener('pointerdown', onOutside)
  }, [searchOpen])

  const searchHref = '/laptops?search=' + encodeURIComponent(search)
  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href + '/')) || (href === '/price-list' && pathname === '/pricelist')
  const showResults = searchOpen && Boolean(search)

  return (
    <motion.header
      className={cn('border-b border-hairline bg-canvas transition-shadow duration-200', cinematicHome && 'cinematic-nav', scrolled && 'shadow-md')}
      initial={cinematicHome && !reduceMotion ? 'hidden' : false}
      animate={cinematicHome ? 'visible' : undefined}
      variants={navbarEntrance}
      data-scrolled={scrolled}
    >
      <div className="navbar-content page-frame grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 pb-2 pt-2 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-8 sm:py-3">
        <Link href="/" className="flex min-h-10 min-w-0 items-center">
          <BrandLogo className="w-[clamp(7.5rem,15vw,11.5rem)] max-w-full" />
        </Link>

        <form
          ref={form}
          role="search"
          className="relative col-span-2 row-start-2 w-full sm:col-span-1 sm:row-start-auto sm:max-w-2xl sm:justify-self-center"
          onSubmit={event => {
            event.preventDefault()
            if (!search) return
            setSearchOpen(false)
            router.push(searchHref)
          }}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false)
          }}
          onKeyDown={event => {
            if (showResults && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
              const links = Array.from(resultPanel.current?.querySelectorAll('a') ?? [])
              const index = links.indexOf(document.activeElement as HTMLAnchorElement)
              if (!links.length || (index === -1 && event.target !== input.current)) return
              event.preventDefault()
              if (event.key === 'ArrowUp' && index <= 0) input.current?.focus()
              else links[Math.min(index + (event.key === 'ArrowDown' ? 1 : -1), links.length - 1)]?.focus()
              return
            }
            if (event.key === 'Escape' && showResults) {
              event.preventDefault()
              input.current?.focus()
              setSearchOpen(false)
            }
          }}
        >
          <div className="flex h-11 items-center rounded-lg border border-hairline bg-surface-1 focus-within:border-brand-primary">
            <button aria-label="بحث" type="submit" className="grid size-11 shrink-0 place-items-center text-ink-muted"><Search size={18} aria-hidden="true" /></button>
            <input
              ref={input}
              type="search"
              aria-label="البحث عن لابتوب"
              autoComplete="off"
              aria-controls={showResults ? 'navbar-search-results' : undefined}
              placeholder="ابحث عن موديل أو مواصفات"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm placeholder:text-ink-muted outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
              value={query}
              onFocus={() => {
                if (!searchOpen && search) setSearchState('loading')
                setSearchOpen(true)
              }}
              onChange={event => {
                const value = event.target.value
                if (value.trim() !== search || !searchOpen) setSearchState(value.trim() ? 'loading' : 'idle')
                setQuery(value)
                setSearchOpen(true)
              }}
            />
            {query && <button type="button" aria-label="مسح البحث" onClick={() => { setQuery(''); input.current?.focus() }} className="grid size-11 shrink-0 place-items-center text-ink-muted"><X size={16} aria-hidden="true" /></button>}
          </div>
          <AnimatePresence initial={false}>
            {showResults && (
              <motion.div
                id="navbar-search-results"
                ref={resultPanel}
                initial={reduceMotion ? false : { opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={panelTransition}
                className="store-overlay store-panel absolute inset-x-0 top-full z-20 mt-2 overflow-hidden"
              >
                <div className="max-h-[min(40dvh,23rem)] divide-y divide-hairline overflow-y-auto">
                  {searchState === 'loading' ? (
                    <p role="status" className="flex items-center gap-2 p-4 text-sm text-ink-muted"><Loader2 size={16} className="animate-spin" /> جاري البحث</p>
                  ) : searchState === 'error' ? (
                    <p role="status" className="p-4 text-sm text-ink-muted">تعذّر تحميل اقتراحات البحث.</p>
                  ) : results.length ? results.map(product => (
                    <Link key={product.id} href={'/laptops/' + product.id} onClick={() => setSearchOpen(false)} className="flex items-center gap-3 p-2.5 hover:bg-surface-1">
                      <Image src={product.photos?.[0] || '/placeholder.jpg'} alt="" width={48} height={40} className="h-10 w-12 shrink-0 rounded bg-surface-1 object-contain" />
                      <span className="min-w-0 flex-1 truncate text-sm font-bold"><bdi>{product.name}</bdi></span>
                      <span className="shrink-0 text-xs font-bold text-brand-primary"><bdi>{product.price.toLocaleString('ar-EG')}</bdi> ج.م</span>
                    </Link>
                  )) : <p role="status" className="p-4 text-sm text-ink-muted">لا توجد نتائج مطابقة.</p>}
                </div>
                <Link href={searchHref} onClick={() => setSearchOpen(false)} className="flex min-h-11 items-center justify-between gap-2 border-t border-hairline px-4 text-sm font-bold text-brand-primary hover:bg-surface-1">
                  عرض كل النتائج <ArrowLeft size={16} aria-hidden="true" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <div className="navbar-actions flex items-center gap-1">
          <ThemeToggle />
          <button type="button" onClick={openCart} aria-haspopup="dialog" aria-label={'سلة المشتريات، ' + count} className="relative grid size-11 place-items-center rounded-lg hover:bg-surface-1">
            <ShoppingBag size={21} aria-hidden="true" />
            {count > 0 && (
              <motion.span key={count} initial={reduceMotion ? false : { scale: 0.7 }} animate={{ scale: 1 }} transition={feedbackSpring} className="absolute end-0 top-0 min-w-5 rounded-full bg-brand-primary px-1 text-center text-xs font-bold text-white">
                {count}
              </motion.span>
            )}
          </button>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger aria-label="القائمة" className="grid size-11 place-items-center rounded-lg hover:bg-surface-1 sm:hidden">
              <Menu size={22} aria-hidden="true" />
            </SheetTrigger>
            <SheetContent dir="rtl" side="right" className="!z-[65] !w-[min(88vw,24rem)] bg-canvas p-0">
              <SheetTitle className="border-b border-hairline px-5 py-4 pe-16 text-base font-extrabold">أقسام المتجر</SheetTitle>
              <nav aria-label="أقسام المتجر" className="grid gap-1 px-3">
                {links.map(({ href, label }) => (
                  <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={isActive(href) ? 'page' : undefined} className={cn('flex min-h-12 items-center justify-between rounded-lg px-3 font-bold hover:bg-surface-1', isActive(href) && 'bg-surface-2 text-brand-primary')}>
                    {label} <ArrowLeft size={15} aria-hidden="true" />
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <nav aria-label="أقسام المتجر" className="hidden border-t border-hairline sm:block">
        <div className="page-frame flex items-center gap-6 lg:gap-9">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined} className={cn('relative flex min-h-10 items-center gap-1.5 whitespace-nowrap text-sm font-bold text-ink-muted hover:text-brand-primary', isActive(href) && 'text-brand-primary')}>
              {href === '/price-list' && <LayoutList size={15} aria-hidden="true" />}
              {label}
              {isActive(href) && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-primary" />}
            </Link>
          ))}
        </div>
      </nav>
    </motion.header>
  )
}
