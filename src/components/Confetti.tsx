import { motion } from 'motion/react'
import { useMemo } from 'react'

const COLORS = ['#818cf8', '#e879f9', '#fbbf24', '#34d399', '#f472b6', '#38bdf8']

// A one-off burst of coloured pieces that fly out and fall down.
export default function Confetti({ count = 70 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 900,
        y: -(Math.random() * 400 + 150),
        rotate: Math.random() * 720 - 360,
        color: COLORS[i % COLORS.length],
        size: Math.random() * 8 + 6,
        delay: Math.random() * 0.2,
        round: Math.random() > 0.5,
      })),
    [count],
  )

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute left-1/2 top-1/2"
          style={{ width: p.size, height: p.size * (p.round ? 1 : 0.5), background: p.color, borderRadius: p.round ? '50%' : 2 }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 900], rotate: p.rotate, opacity: [1, 1, 0] }}
          transition={{ duration: 2.6, delay: p.delay, ease: 'easeOut', times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  )
}
