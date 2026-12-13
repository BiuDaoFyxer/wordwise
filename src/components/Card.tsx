import { motion } from 'motion/react'
import type { ReactNode } from 'react'

// Glass-style panel used across the app, fades up when it scrolls into view.
export default function Card({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={`rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6 ${className}`}
    >
      {children}
    </motion.div>
  )
}
