import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Student from './Student'
import type { StudentLook } from './Student'

/*
 * An endless scene: the students stay in place and move their legs,
 * while the city, trees and road slide to the left behind them.
 * Each moving layer holds two copies side by side and slides by -50%,
 * so the second copy replaces the first without a visible jump.
 */

function Skyline() {
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="h-full w-1/2" aria-hidden="true">
      <g fill="#c4b5fd" opacity="0.55">
        <rect x="20" y="90" width="80" height="130" rx="6" />
        <rect x="110" y="50" width="60" height="170" rx="6" />
        <rect x="420" y="110" width="90" height="110" rx="6" />
        <rect x="700" y="70" width="70" height="150" rx="6" />
        <rect x="780" y="120" width="100" height="100" rx="6" />
        <rect x="1080" y="60" width="90" height="160" rx="6" />
      </g>
      {/* school */}
      <g>
        <rect x="200" y="80" width="190" height="140" rx="8" fill="#fde68a" />
        <path d="M190 86 L295 30 L400 86Z" fill="#f87171" />
        <rect x="282" y="150" width="28" height="70" rx="4" fill="#92400e" />
        {[220, 250, 330, 360].map((x) => (
          <rect key={x} x={x} y="105" width="18" height="18" rx="3" fill="#bfdbfe" />
        ))}
        <circle cx="295" cy="64" r="10" fill="#fff7ed" stroke="#f87171" strokeWidth="3" />
        <rect x="248" y="128" width="94" height="16" rx="4" fill="#4f46e5" />
        <text x="295" y="140" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" fontFamily="sans-serif">
          SCHOOL
        </text>
      </g>
      {/* library */}
      <g>
        <rect x="900" y="100" width="150" height="120" rx="8" fill="#a7f3d0" />
        <rect x="890" y="92" width="170" height="16" rx="4" fill="#10b981" />
        {[915, 950, 985, 1020].map((x) => (
          <rect key={x} x={x} y="120" width="12" height="70" rx="3" fill="#ecfdf5" />
        ))}
        <text x="975" y="104" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" fontFamily="sans-serif">
          LIBRARY
        </text>
      </g>
    </svg>
  )
}

function Trees() {
  const trees = [60, 260, 520, 690, 930, 1110]
  return (
    <svg viewBox="0 0 1200 160" preserveAspectRatio="none" className="h-full w-1/2" aria-hidden="true">
      {trees.map((x, i) => (
        <g key={x}>
          <rect x={x - 5} y="90" width="10" height="70" rx="4" fill="#a16207" />
          <circle cx={x} cy={i % 2 ? 80 : 70} r={i % 2 ? 34 : 42} fill={i % 2 ? '#4ade80' : '#22c55e'} />
          <circle cx={x - 18} cy="92" r="22" fill="#16a34a" opacity="0.7" />
        </g>
      ))}
      {/* street sign */}
      <g>
        <rect x="395" y="70" width="6" height="90" fill="#64748b" />
        <rect x="360" y="52" width="80" height="30" rx="8" fill="#6366f1" />
        <text x="400" y="72" textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff" fontFamily="sans-serif">
          A B C
        </text>
      </g>
      <g>
        <rect x="815" y="60" width="5" height="100" fill="#64748b" />
        <circle cx="817" cy="58" r="10" fill="#fde047" />
      </g>
    </svg>
  )
}

// The road is a CSS pattern; moving its background position makes the dashes slide with no seam.
function Road() {
  return (
    <motion.div
      className="absolute inset-x-0 bottom-0 h-[60px] border-t-8 border-slate-300 bg-slate-400"
      style={{
        backgroundImage: 'linear-gradient(90deg, #f8fafc 0 50px, transparent 50px 100px)',
        backgroundSize: '100px 6px',
        backgroundRepeat: 'repeat-x',
        backgroundPositionY: '22px',
      }}
      animate={{ backgroundPositionX: ['0px', '-100px'] }}
      transition={{ duration: 0.45, repeat: Infinity, ease: 'linear' }}
      aria-hidden="true"
    />
  )
}

function Layer({ children, duration, className }: { children: ReactNode; duration: number; className: string }) {
  return (
    <motion.div
      className={`absolute left-0 flex w-[200%] ${className}`}
      animate={{ x: ['0%', '-50%'] }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
    >
      {children}
      {children}
    </motion.div>
  )
}

const WORDS = ['Hello!', 'Good morning!', 'Thank you!', 'Let’s go!', 'I can do it!', 'See you!', 'Awesome!', 'Nice job!']

// A speech bubble that changes its word every few seconds
function Bubble({ offset }: { offset: number }) {
  const [i, setI] = useState(offset)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 3) % WORDS.length), 2600 + offset * 300)
    return () => clearInterval(t)
  }, [offset])

  return (
    <div className="absolute -top-10 left-1/2 -translate-x-1/2">
      <AnimatePresence mode="wait">
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0.5, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: -6 }}
          transition={{ type: 'spring', damping: 14 }}
          className="relative block whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 text-xs font-extrabold text-indigo-600 shadow-lg sm:text-sm"
        >
          {WORDS[i]}
          <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white" />
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

const STUDENTS: { look: StudentLook; mode: 'run' | 'walk'; accessory: 'backpack' | 'book' | 'headphones'; hair: 'short' | 'long' | 'bun'; left: string; hideOnMobile?: boolean }[] = [
  { look: { skin: '#f5d0b5', hair: '#1f2937', shirt: '#3b82f6', pants: '#1e3a8a', shoes: '#f8fafc' }, mode: 'run', accessory: 'backpack', hair: 'short', left: '12%' },
  { look: { skin: '#eac0a0', hair: '#7c2d12', shirt: '#ec4899', pants: '#334155', shoes: '#fbbf24' }, mode: 'walk', accessory: 'book', hair: 'long', left: '42%' },
  { look: { skin: '#c99a7a', hair: '#111827', shirt: '#10b981', pants: '#1f2937', shoes: '#f43f5e' }, mode: 'run', accessory: 'headphones', hair: 'bun', left: '70%', hideOnMobile: true },
]

export default function StudyScene() {
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[2rem] bg-gradient-to-b from-sky-200 via-rose-100 to-amber-100 shadow-2xl shadow-indigo-500/20 ring-1 ring-white sm:h-[400px]">
      {/* sun */}
      <motion.div
        className="absolute right-[10%] top-8 h-20 w-20 rounded-full bg-gradient-to-br from-yellow-200 to-amber-400 shadow-[0_0_80px_30px_rgba(251,191,36,0.45)]"
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      {/* clouds */}
      {[
        { top: '12%', size: 'w-28', duration: 38, delay: 0 },
        { top: '24%', size: 'w-20', duration: 30, delay: -12 },
        { top: '6%', size: 'w-36', duration: 50, delay: -30 },
      ].map((c, i) => (
        <motion.div
          key={i}
          className={`absolute ${c.size}`}
          style={{ top: c.top }}
          initial={{ left: '105%' }}
          animate={{ left: '-30%' }}
          transition={{ duration: c.duration, delay: c.delay, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 120 50" aria-hidden="true">
            <path d="M20 45 Q0 45 6 30 Q10 16 28 20 Q34 2 56 6 Q74 0 82 18 Q104 12 108 30 Q120 45 100 45Z" fill="white" opacity="0.9" />
          </svg>
        </motion.div>
      ))}
      {/* floating letters */}
      {['A', 'B', 'C', '?', 'E'].map((letter, i) => (
        <motion.span
          key={letter}
          className="absolute select-none text-2xl font-black text-indigo-400/50 sm:text-3xl"
          style={{ left: `${12 + i * 18}%`, top: `${18 + (i % 3) * 8}%` }}
          animate={{ y: [0, -14, 0], rotate: [0, i % 2 ? 10 : -10, 0] }}
          transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        >
          {letter}
        </motion.span>
      ))}

      <Layer duration={60} className="bottom-[60px] h-[170px] sm:h-[220px]">
        <Skyline />
      </Layer>
      <Layer duration={28} className="bottom-[52px] h-[110px] sm:h-[150px]">
        <Trees />
      </Layer>
      <Road />

      {/* students */}
      {STUDENTS.map((s, i) => (
        <div
          key={i}
          className={`absolute bottom-[22px] w-[78px] sm:w-[104px] ${s.hideOnMobile ? 'hidden sm:block' : ''}`}
          style={{ left: s.left }}
        >
          <Bubble offset={i * 2} />
          <Student look={s.look} mode={s.mode} accessory={s.accessory} hairStyle={s.hair} className="w-full" />
        </div>
      ))}
    </div>
  )
}
