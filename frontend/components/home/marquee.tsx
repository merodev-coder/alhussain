'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'

interface MarqueeProps {
  children: ReactNode
  durationSec?: number
  className?: string
  reverse?: boolean
}

export default function Marquee({ children, durationSec = 24, className = '', reverse = false }: MarqueeProps) {
  const [paused, setPaused] = useState(false)

  return (
    <div className={'announcement-strip flex w-full items-stretch ' + className} data-paused={paused}>
      <div className="announcement-viewport min-w-0 flex-1 overflow-hidden" tabIndex={0} role="region" aria-label="إعلانات المتجر">
        <div
          className="announcement-track flex w-max"
          style={{ '--marquee-duration': durationSec + 's', animationDirection: reverse ? 'reverse' : 'normal' } as CSSProperties}
        >
          <div className="flex shrink-0">{children}</div>
          <div className="announcement-repeat flex shrink-0" aria-hidden="true">{children}</div>
        </div>
      </div>
      <button type="button" aria-label={paused ? 'تشغيل الحركة' : 'إيقاف الحركة'} onClick={() => setPaused(value => !value)} className="announcement-toggle grid min-w-9 shrink-0 place-items-center px-2">
        {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
      </button>
    </div>
  )
}
