import { motion } from 'motion/react'
import type { ActivityLog } from '../types'
import { lastDays, toDateKey, weekdayShort } from '../utils/date'

export default function WeeklyChart({ activity, goal }: { activity: ActivityLog; goal: number }) {
  const days = lastDays(7)
  const values = days.map((d) => activity[d] ?? 0)
  const max = Math.max(goal, ...values, 1)
  const today = toDateKey()
  const total = values.reduce((a, b) => a + b, 0)

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">7 ngày qua</h2>
        <span className="text-sm text-slate-400">{total} lượt ôn</span>
      </div>
      <div className="relative mt-6 flex h-48 items-end gap-3" role="img" aria-label={`Số lượt ôn 7 ngày qua: ${values.join(', ')}`}>
        {/* daily goal line */}
        <div className="absolute inset-x-0 border-t border-dashed border-amber-300/40" style={{ bottom: `${(goal / max) * 100}%` }}>
          <span className="absolute -top-5 right-0 text-[10px] font-semibold uppercase tracking-wider text-amber-300/70">Mục tiêu</span>
        </div>
        {days.map((day, i) => {
          const value = values[i]
          const reached = value >= goal
          return (
            <div key={day} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-xs font-bold text-slate-300 opacity-0 transition group-hover:opacity-100">{value}</span>
              <motion.div
                className={`w-full max-w-10 rounded-xl ${
                  reached ? 'bg-gradient-to-t from-fuchsia-500 to-amber-300' : 'bg-gradient-to-t from-indigo-600 to-indigo-400'
                } ${value === 0 ? 'opacity-20' : ''}`}
                initial={{ height: 0 }}
                whileInView={{ height: `${Math.max((value / max) * 100, 4)}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              />
              <span className={`text-xs ${day === today ? 'font-bold text-white' : 'text-slate-500'}`}>{weekdayShort(day)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
