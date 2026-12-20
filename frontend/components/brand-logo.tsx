import Image from 'next/image'
import { cn } from '@/lib/utils'

export default function BrandLogo({
  className,
  darkSurface = false,
}: {
  className?: string
  darkSurface?: boolean
}) {
  return (
    <span role="img" aria-label="الحسين لابتوب" className={cn('inline-block', className)}>
      {!darkSurface && (
        <Image src="/alhussein-logo.webp" alt="" width={940} height={188} sizes="240px" className="brand-logo-light h-auto w-full" />
      )}
      <Image
        src="/alhussein-logo-dark.webp"
        alt=""
        width={940}
        height={188}
        sizes="240px"
        className={cn('h-auto w-full', !darkSurface && 'brand-logo-dark')}
      />
    </span>
  )
}
