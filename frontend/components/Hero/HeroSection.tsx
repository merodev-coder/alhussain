'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from 'framer-motion'
import { ChevronDown, CreditCard, Headphones, Play, ShieldCheck, ShoppingCart, Truck } from 'lucide-react'
import Image from 'next/image'
import { easeOut, feedbackSpring } from '@/lib/motion-presets'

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

export default function HeroSection() {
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
        <span className="cinematic-title">الحسين لابتوب</span>
      </motion.h1>
      <motion.p className="cinematic-description" variants={fade(0.72, 0.52, 15)}>
        لابتوبات  · إكسسوارات · وحلول تقنية متكاملة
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
