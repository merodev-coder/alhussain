'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from 'framer-motion'
import { ArrowLeft, ArrowRight, ChevronDown, CreditCard, Headphones, Pause, Play, ShieldCheck, ShoppingCart, Truck } from 'lucide-react'
import Image from 'next/image'
import CatalogImage from '@/components/catalog-image'
import Reveal from '@/components/home/reveal'
import type { HeroSlide } from '@/lib/types'
import { easeOut, feedbackSpring, panelTransition } from '@/lib/motion-presets'

const fade = (delay: number | undefined, duration: number, y = 0, scale = 1): Variants => ({
  hidden: { opacity: 0, y, scale },
  visible: { opacity: 1, y: 0, scale: 1, transition: { ...(delay === undefined ? {} : { delay }), duration, ease: easeOut } },
})

const headline: Variants = {
  hidden: { opacity: 0, y: 24, clipPath: 'inset(0 0 100% 0)' },
  visible: {
    opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)',
    transition: { delay: 0.48, duration: 0.74, ease: easeOut },
  },
}

const actions: Variants = { visible: { transition: { delayChildren: 0.88, staggerChildren: 0.09 } } }
const action: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1, y: 0,
    transition: { opacity: { duration: 0.38, ease: easeOut }, y: { type: 'spring', stiffness: 260, damping: 30 } },
  },
}
const benefits: Variants = { visible: { transition: { delayChildren: 1.08, staggerChildren: 0.085 } } }
const benefit = fade(undefined, 0.43, 12)
const artworkSizes = '(max-width: 640px) 100vw, 85vw'

const serviceBenefits = [
  { icon: Truck, title: 'شحن سريع', detail: 'لجميع المحافظات' },
  { icon: ShieldCheck, title: 'ضمان موثوق', detail: 'على معظم المنتجات' },
  { icon: CreditCard, title: 'دفع آمن', detail: 'طرق دفع متعددة' },
  { icon: Headphones, title: 'دعم فني', detail: 'متوفر دائمًا' },
]

function CinematicHero() {
  const hero = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const inView = useInView(hero)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const opacity = useTransform(scrollYProgress, [0, 0.16, 0.88], [1, 1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.88], [1, 0.94])
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const x = useSpring(pointerX, { stiffness: 75, damping: 22 })
  const y = useSpring(pointerY, { stiffness: 75, damping: 22 })

  function resetPointer() {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <motion.section
      ref={hero}
      className="cinematic-hero"
      aria-labelledby="cinematic-title"
      data-in-view={inView}
      initial={reduceMotion ? false : 'hidden'}
      animate="visible"
      onPointerMove={event => {
        if (reduceMotion || event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches) return
        const rect = event.currentTarget.getBoundingClientRect()
        pointerX.set(((event.clientX - rect.left) / rect.width - 0.5) * 22)
        pointerY.set(((event.clientY - rect.top) / rect.height - 0.5) * 12)
      }}
      onPointerLeave={resetPointer}
    >
      <motion.div className="cinematic-ambient" variants={fade(0, 0.9)} aria-hidden="true">
        <div className="cinematic-light" />
      </motion.div>

      <div className="cinematic-stage" aria-hidden="true">
        <motion.div style={reduceMotion ? undefined : { opacity, scale }}>
          <motion.div style={reduceMotion ? undefined : { x, y }}>
            <div className="cinematic-float">
              <motion.div className="cinematic-ground" variants={fade(0.28, 0.85)}>
                <div className="cinematic-shadow" />
                <div className="cinematic-reflection">
                  <Image src="/promo/editorial-laptop.webp" alt="" fill sizes={artworkSizes} className="cinematic-device" />
                </div>
              </motion.div>
              <motion.div className="cinematic-device-frame" variants={fade(0.22, 0.9, 40, 0.94)}>
                <Image src="/promo/editorial-laptop.webp" alt="" fill sizes={artworkSizes} preload className="cinematic-device" />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <motion.p className="cinematic-eyebrow" variants={fade(0.38, 0.55, 12)}>
        متجرك المتكامل للأجهزة والإكسسوارات
      </motion.p>
      <motion.h1 id="cinematic-title" className="cinematic-headline" variants={headline}>
        <span className="cinematic-title">الحسين ستور</span>
      </motion.h1>
      <motion.p className="cinematic-description" variants={fade(0.72, 0.52, 15)}>
        لابتوبات · كمبيوترات · إكسسوارات · وحلول تقنية متكاملة
      </motion.p>
      <motion.div className="cinematic-actions" variants={actions}>
        <motion.div variants={action} whileHover={reduceMotion ? undefined : { y: -3 }} whileTap={reduceMotion ? undefined : { scale: 0.97 }} transition={feedbackSpring}>
          <Link href="/laptops" className="cinematic-cta cinematic-cta-primary"><ShoppingCart size={20} aria-hidden="true" /> تسوق الآن</Link>
        </motion.div>
        <motion.div variants={action} whileHover={reduceMotion ? undefined : { y: -3 }} whileTap={reduceMotion ? undefined : { scale: 0.97 }} transition={feedbackSpring}>
          <Link href="/about" className="cinematic-cta cinematic-cta-secondary"><Play size={17} aria-hidden="true" /> تعرف على المتجر</Link>
        </motion.div>
      </motion.div>

      <motion.ul className="cinematic-benefits" variants={benefits}>
        {serviceBenefits.map(({ icon: Icon, title, detail }) => (
          <motion.li key={title} variants={benefit}>
            <Icon aria-hidden="true" />
            <div><strong>{title}</strong><span>{detail}</span></div>
          </motion.li>
        ))}
      </motion.ul>

      <motion.div className="cinematic-scroll" variants={fade(1.45, 0.35)}>
        <a href="#home-categories" aria-label="انتقل إلى أقسام المتجر">
          <ChevronDown aria-hidden="true" />
        </a>
      </motion.div>
    </motion.section>
  )
}

function HeroArtwork({ slide }: { slide: HeroSlide }) {
  const images = slide.images
  const touchStart = useRef<number | null>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const reduceMotion = useReducedMotion()
  const count = images.length
  const currentIndex = count ? index % count : 0
  const source = images[currentIndex]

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
          alt={slide.headline || 'عرض من الحسين للاب توب'}
          fill
          loading={currentIndex === 0 ? 'eager' : undefined}
          sizes="(min-width: 1536px) 1440px, 100vw"
          className="object-contain"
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
      {slide.buttonLink ? (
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
    <>
      <CinematicHero />
      {mainSlide && (
        <Reveal as="section" className="page-frame py-4 sm:py-7" amount={0.12}>
          <HeroArtwork key={mainSlide.id} slide={mainSlide} />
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
        </Reveal>
      )}
    </>
  )
}
