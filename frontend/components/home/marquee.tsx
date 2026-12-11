'use client'

import type { CSSProperties, ReactNode } from 'react'

interface MarqueeProps {
  children: ReactNode
  durationSec?: number
  className?: string
}

export default function Marquee({ children, durationSec = 24, className = '' }: MarqueeProps) {
  return (
    <div className={'announcement-strip flex w-full items-stretch ' + className}>
      <div className="announcement-viewport min-w-0 flex-1 overflow-hidden" tabIndex={0} role="region" aria-label="إعلانات المتجر">
        <div
          className="announcement-track flex w-max"
          style={{ '--marquee-duration': durationSec + 's' } as CSSProperties}
        >
          <div className="flex shrink-0">{children}</div>
          <div className="announcement-repeat flex shrink-0" aria-hidden="true">{children}</div>
        </div>
      </div>
    </div>
  )
}
