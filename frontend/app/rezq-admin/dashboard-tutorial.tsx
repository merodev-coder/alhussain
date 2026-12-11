'use client'

import { useRef, useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { motion, useReducedMotion } from 'framer-motion'
import { Play, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

function getVideoId(value: string) {
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    return null
  }
  if (!['https:', 'http:'].includes(url.protocol)) return null

  const isYouTube = ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)
  const isPrivacyEnhanced = ['youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname)
  let id: string | null = null
  if (['youtu.be', 'www.youtu.be'].includes(url.hostname)) {
    id = url.pathname.match(/^\/([^/]+)\/?$/)?.[1] ?? null
  } else if (isYouTube && url.pathname === '/watch') {
    id = url.searchParams.get('v')
  } else if (isYouTube || isPrivacyEnhanced) {
    id = url.pathname.match(/^\/embed\/([^/]+)\/?$/)?.[1] ?? null
  }

  return id && /^[\w-]{11}$/.test(id) ? id : null
}

export function DashboardTutorial({ url, pageTitle }: { url: string; pageTitle: string }) {
  const [open, setOpen] = useState(false)
  const actionsRef = useRef<Dialog.Root.Actions>(null)
  const reduceMotion = useReducedMotion()
  const videoId = getVideoId(url)
  if (!videoId) return null

  const label = 'شرح استخدام الصفحة'
  const transition = { duration: reduceMotion ? 0 : 0.2 }

  return (
    <Dialog.Root
      open={open}
      actionsRef={actionsRef}
      onOpenChange={(nextOpen, details) => {
        if (!nextOpen && !reduceMotion) details.preventUnmountOnClose()
        setOpen(nextOpen)
      }}
    >
      <Dialog.Trigger
        render={<Button variant="outline" size="sm" className="h-9 border-hairline text-ink sm:px-3" />}
      >
        <Play aria-hidden="true" />
        {label}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop
          className="fixed inset-0 z-50 bg-black/60"
          render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: open ? 1 : 0 }} transition={transition} />}
        />
        <Dialog.Popup
          dir="rtl"
          className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-hairline bg-canvas p-3 text-ink shadow-xl outline-none sm:p-5"
          render={
            <motion.div
              initial="closed"
              animate={open ? 'open' : 'closed'}
              variants={{
                open: { opacity: 1, scale: 1 },
                closed: { opacity: 0, scale: reduceMotion ? 1 : 0.97 },
              }}
              transition={transition}
              onAnimationComplete={state => {
                if (state === 'closed' && !open) actionsRef.current?.unmount()
              }}
            />
          }
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <Dialog.Title className="font-sans text-base font-bold">
              {label} · {pageTitle}
            </Dialog.Title>
            <Dialog.Close render={<Button variant="ghost" size="icon-lg" aria-label="إغلاق" />}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="aspect-video overflow-hidden rounded-lg bg-black">
            {open && (
              <iframe
                className="size-full border-0"
                src={`https://www.youtube-nocookie.com/embed/${videoId}?hl=ar&playsinline=1`}
                title={`${label} · ${pageTitle}`}
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}
          </div>
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block rounded-sm text-sm font-medium text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            شاهد الفيديو على يوتيوب
          </a>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
