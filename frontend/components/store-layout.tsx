'use client'

import { motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { pageEntrance } from '@/lib/motion-presets'
import Navbar from './navbar'
import Footer from './footer'
import WhatsAppFAB from './whatsapp-fab'
import CartDrawer from './cart-drawer'
import TopAnnouncementBar from './home/top-announcement-bar'
import { CartProvider } from '@/lib/cart-context'

interface StoreLayoutProps {
  children: React.ReactNode
  /** Shows the promo/installment-brands strip above the navbar. Homepage only. */
  showTopBar?: boolean
}

export default function StoreLayout({ children, showTopBar = false }: StoreLayoutProps) {
  const reduceMotion = useReducedMotion()
  return (
    <CartProvider>
      <MotionConfig reducedMotion="user">
        <div className="storefront flex min-h-dvh flex-col">
          <div className="sticky top-0 z-40">
            {showTopBar && <TopAnnouncementBar />}
            <Navbar />
          </div>
          <motion.main
            id="main-content"
            tabIndex={-1}
            className="min-w-0 flex-1 outline-none"
            initial={showTopBar || reduceMotion ? false : 'initial'}
            animate="ready"
            variants={pageEntrance}
          >
            {children}
          </motion.main>
          <Footer />
          <WhatsAppFAB />
          <CartDrawer />
        </div>
      </MotionConfig>
    </CartProvider>
  )
}
