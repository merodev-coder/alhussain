import type { Transition, Variants } from 'framer-motion'

export const easeOut = [0.22, 1, 0.36, 1] as const
export const panelTransition: Transition = { duration: 0.26, ease: easeOut }
export const feedbackSpring: Transition = { type: 'spring', stiffness: 480, damping: 31 }

export const pageEntrance: Variants = {
  initial: { opacity: 0.72, y: 8 },
  ready: { opacity: 1, y: 0, transition: panelTransition },
}
