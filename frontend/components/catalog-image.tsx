'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'

export default function CatalogImage({ fallback = '/placeholder.jpg', ...props }: ImageProps & { fallback?: string }) {
  const [failedSource, setFailedSource] = useState<ImageProps['src'] | null>(null)
  return (
    <Image
      {...props}
      src={!props.src || failedSource === props.src ? fallback : props.src}
      onError={event => {
        setFailedSource(props.src)
        props.onError?.(event)
      }}
    />
  )
}
