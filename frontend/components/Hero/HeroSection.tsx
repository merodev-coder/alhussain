'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Laptop, Pause, Play } from 'lucide-react'
import CatalogImage from '@/components/catalog-image'
import type { HeroSlide } from '@/lib/types'
import { panelTransition } from '@/lib/motion-presets'

function HeroArtwork({ slide }: { slide?: HeroSlide }) {
  const images = slide?.images ?? []
  const touchStart = useRef<number | null>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const reduceMotion = useReducedMotion()
  const count = images.length
  const currentIndex = count ? index % count : 0
  const source = images[currentIndex] || '/promo/editorial-laptop.webp'

  useEffect(() => {
    if (reduceMotion || !playing || hovered || focused || count < 2) return
    const timer = window.setInterval(() => setIndex(current => (current + 1) % count), 5500)
    return () => window.clearInterval(timer)
  }, [count, hovered, focused, playing, reduceMotion])

  const artwork = (
    <AnimatePresence initial={false}>
      <motion.div
        key={source}
        initial={{ opacity: reduceMotion ? 1 : 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: reduceMotion ? 1 : 0 }}
        transition={reduceMotion ? { duration: 0 } : panelTransition}
        className="absolute inset-0"
      >
        <CatalogImage
          src={source}
          alt={slide?.headline || (slide ? 'عرض من الحسين للاب توب' : '')}
          fill
          loading={currentIndex === 0 ? 'eager' : undefined}
          fetchPriority={!slide ? 'high' : undefined}
          sizes="(min-width: 1536px) 850px, (min-width: 1024px) 55vw, 100vw"
          className={slide ? 'object-contain' : 'object-cover'}
        />
      </motion.div>
    </AnimatePresence>
  )

  return (
    <div
      className="hero-artwork"
      onTouchStart={event => { touchStart.current = event.touches[0].clientX }}
      onTouchCancel={() => { touchStart.current = null }}
      onTouchEnd={event => {
        const start = touchStart.current
        touchStart.current = null
        if (start === null || count < 2) return
        const distance = start - event.changedTouches[0].clientX
        if (Math.abs(distance) < 45) return
        setIndex((currentIndex + (distance > 0 ? 1 : -1) + count) % count)
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      {slide?.buttonLink ? (
        <Link href={slide.buttonLink} aria-label={slide.buttonText || slide.headline || 'تصفح العرض'} className="absolute inset-0">
          {artwork}
        </Link>
      ) : artwork}
      {count > 1 && (
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 sm:inset-x-5 sm:bottom-5">
          <div className="flex gap-1 rounded-lg bg-[#102521] p-1 text-white">
            <button type="button" className="hero-control" aria-label="الصورة السابقة" onClick={() => setIndex((currentIndex + count - 1) % count)}>
              <ArrowRight size={17} />
            </button>
            <button type="button" className="hero-control" aria-label="الصورة التالية" onClick={() => setIndex((currentIndex + 1) % count)}>
              <ArrowLeft size={17} />
            </button>
            {!reduceMotion && (
              <button type="button" className="hero-control" aria-label={playing ? 'إيقاف العرض التلقائي' : 'تشغيل العرض التلقائي'} onClick={() => setPlaying(!playing)}>
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
            )}
          </div>
          <span aria-live={playing && !hovered && !focused && !reduceMotion ? 'off' : 'polite'} className="rounded-md bg-[#102521] px-3 py-2 text-sm tabular-nums text-white" dir="ltr">
            {currentIndex + 1} / {count}
          </span>
        </div>
      )}
    </div>
  )
}

export default function HeroSection({ slides = [] }: { slides?: HeroSlide[] }) {
  const activeSlides = slides.filter(slide => slide.isActive && slide.images?.length).sort((a, b) => a.order - b.order)
  const [mainSlide, ...otherSlides] = activeSlides

  return (
    <section className="page-frame py-4 sm:py-7">
      <div className="hero-campaign">
        <div className="hero-copy">
          <div className="flex items-center gap-2 text-sm font-bold text-[#83e2cf]">
            <Laptop size={19} aria-hidden="true" />
            الحسين للاب توب
          </div>
          <h1>لابتوب يناسب<br /> طريقة شغلك.</h1>
          <p className="max-w-sm text-base leading-relaxed text-[#c3d4ce] sm:text-lg">
            لابتوبات مستوردة للأعمال والجرافيك، وإكسسوارات تكمل جهازك.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link href="/laptops" className="hero-primary">تصفح اللابتوبات <ArrowLeft size={17} aria-hidden="true" /></Link>
            <Link href="/accessories" className="hero-secondary">الإكسسوارات</Link>
          </div>
        </div>
        <HeroArtwork key={mainSlide?.id} slide={mainSlide} />
      </div>
      {otherSlides.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4">
          {otherSlides.slice(0, 2).map(slide => {
            const photo = (
              <div className="relative aspect-[2.35] overflow-hidden rounded-lg bg-surface-2 sm:rounded-xl">
                <CatalogImage src={slide.images[0]} alt={slide.headline || 'عرض من الحسين للاب توب'} fill sizes="(max-width: 1536px) 50vw, 720px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              </div>
            )
            return slide.buttonLink
              ? <Link key={slide.id} href={slide.buttonLink} className="group block">{photo}</Link>
              : <div key={slide.id}>{photo}</div>
          })}
        </div>
      )}
    </section>
  )
}
