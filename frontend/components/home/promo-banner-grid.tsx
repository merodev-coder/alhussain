'use client'

import Image from 'next/image'
import Link from 'next/link'
import Reveal from './reveal'

type PromoTile = {
  src: string
  alt: string
  href: string
}

const TILES: PromoTile[] = [
  { src: '/promo/banners/printers-projector.png', alt: 'الطابعات والبروجيكتر', href: '/category/monitors' },
  { src: '/promo/banners/sound-system.png', alt: 'ساوند سيستم', href: '/category/monitors' },
  { src: '/promo/banners/storage-space.webp', alt: 'مساحة تكفي كل احتياجاتك', href: '/category/storage' },
  { src: '/promo/banners/build-your-pc.png', alt: 'جمّع جهاز أحلامك', href: '/laptops' },
]

export default function PromoBannerGrid() {
  return (
    <Reveal direction="scale" className="w-full py-8 sm:py-10">
      <div className="page-frame">
        <div className="store-promos">
          {TILES.map(tile => (
            <Link
              key={tile.src}
              href={tile.href}
              className="store-promo"
            >
                <Image
                  src={tile.src}
                  alt={tile.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-contain"
                />
            </Link>
          ))}
        </div>
      </div>
    </Reveal>
  )
}

