'use client'

import { useState } from 'react'
import Reveal from './reveal'

// The 5 feature cards below. "dark" alternates true/false so the row reads
// dark-light-dark-light-dark, and each gif is a small looping animated icon
// (played natively by the <img> tag) rather than a static lucide icon.
const TRUST_POINTS = [
  {
    gif: '/icons/trust/return-policy.gif',
    title: 'سياسة استرجاع واستبدال سهلة',
    desc: 'استرجاع خلال 48 ساعة بدون تعقيد، واستبدال خلال 14 يومًا وفق سياسة واضحة وبسيطة.',
    dark: true,
  },
  {
    gif: '/icons/trust/happy-customers.gif',
    title: '500+ عميل سعيد',
    desc: 'مئات العملاء وثقوا فينا، وبنكمل بنفس مستوى الجودة والخدمة مع كل جهاز بنبيعه.',
    dark: false,
  },
  {
    gif: '/icons/trust/support-247.gif',
    title: 'فحص كامل ودعم ما بعد البيع',
    desc: 'كل جهاز بيتفحص بعناية قبل التسليم، مع دعم فني مستمر لضمان أفضل أداء ليك.',
    dark: true,
  },
  {
    gif: '/icons/trust/warranty.gif',
    title: 'ضمان حتى سنة كاملة',
    desc: 'كل جهاز بييجي بضمان بيوصل لسنة كاملة، عشان تستمتع براحة بال وأداء موثوق.',
    dark: false,
  },
  {
    gif: '/icons/trust/delivery.gif',
    title: 'توصيل لأي مكان في مصر',
    desc: 'توصيل سريع وآمن لكل محافظات مصر، بترتيبات مرنة تناسب جدولك.',
    dark: true,
  },
]

export default function TrustSection() {
  return (
    <section
      className="trust-section relative overflow-hidden py-16 sm:py-20"
    >
      {/* Angled top divider echoing the hero's cut corners */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-10 bg-canvas"
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 40%, 0 100%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-10">
          <span className="inline-block font-body text-xs sm:text-sm text-brand-primary font-bold tracking-wide mb-2 px-3 py-1 rounded-full bg-brand-primary/10">
            لماذا نحن؟
          </span>
          <h2 className="font-sans font-extrabold text-ink text-2xl sm:text-3xl lg:text-4xl text-balance">
            لماذا تختار الحسين للاب توب؟
          </h2>
        </Reveal>
      </div>

      {/* Full width, not capped to the max-w-7xl container, so the row uses
          the whole section instead of leaving space at the edges. */}
      <div className="relative w-full px-4 sm:px-6 lg:px-10">
        <TrustCardsRow />
      </div>
    </section>
  )
}

function TrustCardsRow() {
  const [hovered, setHovered] = useState<number | null>(null)
  const [everHovered, setEverHovered] = useState(false)

  return (
    <div className="relative">
      {/* A one-time hint that this row is interactive, matching the reference
          design's floating "Hover" pill — it fades away for good the first
          time someone actually hovers a card. */}
      <div
        className={`trust-hint pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 hidden items-center gap-1.5 rounded-full bg-inverse-canvas px-3 py-1 text-xs font-body text-white shadow-lg transition-opacity duration-700 ${
          everHovered ? 'opacity-0' : 'opacity-100 animate-hint-bounce'
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" />
        مرّر بالماوس
      </div>

      <Reveal direction="up" amount={0.08} className="trust-cards grid gap-3">
        {TRUST_POINTS.map((point, idx) => {
          const isHovered = hovered === idx
          return (
              <div
                key={point.title}
                onMouseEnter={() => {
                  setHovered(idx)
                  setEverHovered(true)
                }}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => {
                  setHovered(idx)
                  setEverHovered(true)
                }}
                onBlur={() => setHovered(null)}
                tabIndex={0}
                data-expanded={isHovered}
                className={`trust-card relative flex min-w-0 items-center gap-3 overflow-hidden rounded-[26px] border p-4 transition-[flex-grow,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                  point.dark
                    ? 'bg-inverse-canvas border-inverse-canvas text-white'
                    : 'bg-canvas border-hairline text-ink'
                } ${isHovered ? 'shadow-2xl sm:z-10' : 'hover:shadow-lg'}`}
              >
                {/* faint technical dot-grid + ring pattern, echoing the reference cards */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.08]"
                  style={{
                    backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
                    backgroundSize: '14px 14px',
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full border-2 transition-transform duration-700 ${
                    point.dark ? 'border-brand-primary/20' : 'border-brand-primary/15'
                  } ${isHovered ? 'scale-125 rotate-45' : 'scale-100'}`}
                />

                {/* Icon — same <img> element persists across states so the gif never restarts */}
                <div
                  className="relative size-10 shrink-0 transition-all duration-500"
                >
                  <img
                    src={point.gif}
                    alt=""
                    aria-hidden="true"
                    width={150}
                    height={150}
                    decoding="async"
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                </div>

                {/* Text */}
                <div className="trust-card-copy relative flex min-w-0 flex-1 flex-col">
                  <p className="font-sans text-sm font-bold leading-snug sm:text-[15px]">
                    {point.title}
                  </p>
                  <p
                    className={`trust-card-description mt-1 overflow-hidden font-body text-sm leading-relaxed transition-[max-height,opacity,margin] duration-500 ${
                      point.dark ? 'text-white/70' : 'text-ink-muted'
                    }`}
                  >
                    {point.desc}
                  </p>
                </div>
              </div>
          )
        })}
      </Reveal>
    </div>
  )
}
