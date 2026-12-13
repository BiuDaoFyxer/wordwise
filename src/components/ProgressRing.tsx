import { motion } from 'motion/react'
import type { ReactNode } from 'react'

interface Props {
  value: number // 0..1
  size?: number
  stroke?: number
  children?: ReactNode
}

// Circular progress drawn with SVG. pathLength animates from 0 to the value.
export default function ProgressRing({ value, size = 160, stroke = 14, children }: Props) {
  const r = (size - stroke) / 2
  const clamped = Math.min(Math.max(value, 0), 1)

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="50%" stopColor="#e879f9" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ring-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped, opacity: clamped > 0 ? 1 : 0 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
          style={{ filter: 'drop-shadow(0 0 8px rgba(232,121,249,0.5))' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}
