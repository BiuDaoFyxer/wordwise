import type { DeckColor } from '../types'

// Full class names written out so Tailwind can find them when it scans the code.
export const deckColors: Record<DeckColor, { gradient: string; text: string; ring: string; soft: string }> = {
  indigo: { gradient: 'from-indigo-500 to-violet-600', text: 'text-indigo-300', ring: 'ring-indigo-400/40', soft: 'bg-indigo-500/15' },
  emerald: { gradient: 'from-emerald-400 to-teal-600', text: 'text-emerald-300', ring: 'ring-emerald-400/40', soft: 'bg-emerald-500/15' },
  amber: { gradient: 'from-amber-400 to-orange-600', text: 'text-amber-300', ring: 'ring-amber-400/40', soft: 'bg-amber-500/15' },
  rose: { gradient: 'from-rose-400 to-pink-600', text: 'text-rose-300', ring: 'ring-rose-400/40', soft: 'bg-rose-500/15' },
  sky: { gradient: 'from-sky-400 to-blue-600', text: 'text-sky-300', ring: 'ring-sky-400/40', soft: 'bg-sky-500/15' },
  fuchsia: { gradient: 'from-fuchsia-400 to-purple-600', text: 'text-fuchsia-300', ring: 'ring-fuchsia-400/40', soft: 'bg-fuchsia-500/15' },
}
