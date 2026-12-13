import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { useStore } from '../store/useStore'
import { toDateKey } from '../utils/date'
import { BOX_LABELS, isDue, isMastered } from '../utils/srs'
import { deckStats, getStreak } from '../utils/stats'
import { speak } from '../utils/speech'
import { deckColors } from '../utils/colors'
import AnimatedNumber from '../components/AnimatedNumber'
import Card from '../components/Card'
import ProgressRing from '../components/ProgressRing'
import WeeklyChart from '../components/WeeklyChart'
import { BoltIcon, BookIcon, ClockIcon, FlameIcon, SpeakerIcon, TrophyIcon } from '../components/Icons'

function greeting() {
  const h = new Date().getHours()
  if (h < 11) return 'Chào buổi sáng'
  if (h < 14) return 'Chào buổi trưa'
  if (h < 18) return 'Chào buổi chiều'
  return 'Chào buổi tối'
}

export default function Dashboard() {
  const { decks, activity, xp, dailyGoal, userName } = useStore()
  const allWords = decks.flatMap((d) => d.words.map((w) => ({ ...w, deckId: d.id })))
  const today = activity[toDateKey()] ?? 0
  const streak = getStreak(activity)
  const due = allWords.filter(isDue).length
  const mastered = allWords.filter(isMastered).length

  // Same "word of the day" for the whole day: pick by the date number.
  const wordOfDay = useMemo(() => {
    if (allWords.length === 0) return null
    const seed = Number(toDateKey().replaceAll('-', ''))
    return allWords[seed % allWords.length]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allWords.length])

  const boxCounts = BOX_LABELS.map((_, box) => allWords.filter((w) => w.box === box).length)
  const firstDueDeck = decks.find((d) => d.words.some(isDue))

  const stats = [
    { label: 'Ngày học liên tiếp', value: streak, icon: FlameIcon, tint: 'from-orange-500/30 to-rose-500/10 text-orange-300' },
    { label: 'Tổng XP', value: xp, icon: BoltIcon, tint: 'from-amber-400/30 to-yellow-500/10 text-amber-300' },
    { label: 'Từ đã thuộc', value: mastered, icon: TrophyIcon, tint: 'from-emerald-400/30 to-teal-500/10 text-emerald-300' },
    { label: 'Cần ôn hôm nay', value: due, icon: ClockIcon, tint: 'from-sky-400/30 to-indigo-500/10 text-sky-300' },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-indigo-600/40 via-fuchsia-600/20 to-transparent p-6 sm:p-10">
        <motion.div
          className="pointer-events-none absolute -right-10 -top-10 text-[10rem] leading-none opacity-20 sm:text-[14rem]"
          animate={{ rotate: [0, 8, 0], y: [0, -10, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        >
          📚
        </motion.div>
        <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="font-semibold text-indigo-200">
          {greeting()}{userName ? `, ${userName}` : ''} 👋
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-2 max-w-xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl"
        >
          Hôm nay mình ôn{' '}
          <span className="animate-gradient bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
            {due > 0 ? `${due} từ` : 'từ mới'}
          </span>{' '}
          nhé?
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-6 flex flex-wrap gap-3"
        >
          <Link
            to={firstDueDeck ? `/study/${firstDueDeck.id}` : '/decks'}
            className="group relative overflow-hidden rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-lg shadow-fuchsia-500/30 transition hover:scale-105"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-fuchsia-200/80 to-transparent transition duration-700 group-hover:translate-x-full" />
            <span className="relative">{firstDueDeck ? 'Bắt đầu ôn →' : 'Xem bộ từ →'}</span>
          </Link>
          <Link to="/quiz" className="rounded-full px-6 py-3 text-sm font-bold ring-1 ring-white/25 transition hover:bg-white/10">
            Làm bài kiểm tra
          </Link>
        </motion.div>
      </section>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tint }, i) => (
          <Card key={label} delay={i * 0.08} className="!p-5">
            <motion.div whileHover={{ y: -4 }} className="flex flex-col gap-3">
              <span className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${tint}`}>
                <Icon className="h-6 w-6" />
              </span>
              <p className="text-3xl font-extrabold tracking-tight">
                <AnimatedNumber value={value} />
              </p>
              <p className="text-sm text-slate-400">{label}</p>
            </motion.div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Daily goal */}
        <Card className="flex flex-col items-center text-center">
          <h2 className="self-start text-lg font-bold">Mục tiêu hôm nay</h2>
          <div className="my-4">
            <ProgressRing value={today / dailyGoal} size={180}>
              <div>
                <p className="text-4xl font-extrabold">
                  <AnimatedNumber value={today} />
                </p>
                <p className="text-sm text-slate-400">/ {dailyGoal} lượt ôn</p>
              </div>
            </ProgressRing>
          </div>
          <p className="text-sm text-slate-300">
            {today >= dailyGoal ? '🎉 Xong mục tiêu rồi, giỏi quá!' : `Còn ${dailyGoal - today} lượt nữa là đạt mục tiêu`}
          </p>
        </Card>

        <Card delay={0.1}>
          <WeeklyChart activity={activity} goal={dailyGoal} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Word of the day */}
        {wordOfDay && (
          <Card className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-fuchsia-500/30 blur-3xl" />
            <p className="text-xs font-bold uppercase tracking-widest text-fuchsia-300">Từ vựng của ngày</p>
            <div className="mt-3 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-4xl font-extrabold tracking-tight">{wordOfDay.term}</h2>
                <p className="mt-1 text-slate-400">
                  {wordOfDay.phonetic} · <span className="italic">{wordOfDay.partOfSpeech}</span>
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => speak(wordOfDay.term)}
                aria-label={`Nghe phát âm ${wordOfDay.term}`}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-fuchsia-200 ring-1 ring-white/15 hover:bg-white/20"
              >
                <SpeakerIcon />
              </motion.button>
            </div>
            <p className="mt-4 text-lg font-semibold text-indigo-100">{wordOfDay.meaning}</p>
            {wordOfDay.example && <p className="mt-2 border-l-2 border-fuchsia-400/60 pl-3 italic text-slate-300">“{wordOfDay.example}”</p>}
          </Card>
        )}

        {/* Memory strength */}
        <Card delay={0.1}>
          <h2 className="text-lg font-bold">Mức độ ghi nhớ</h2>
          <p className="text-sm text-slate-400">Bạn nhớ {allWords.length} từ của mình đến đâu</p>
          <div className="mt-5 flex h-4 overflow-hidden rounded-full bg-white/5">
            {boxCounts.map((count, box) => (
              <motion.div
                key={box}
                className={['bg-slate-500', 'bg-rose-400', 'bg-amber-400', 'bg-sky-400', 'bg-indigo-400', 'bg-emerald-400'][box]}
                initial={{ width: 0 }}
                whileInView={{ width: `${(count / Math.max(allWords.length, 1)) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: box * 0.08 }}
              />
            ))}
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {BOX_LABELS.map((label, box) => (
              <li key={label} className="flex items-center gap-2 text-sm">
                <span className={`h-3 w-3 rounded-full ${['bg-slate-500', 'bg-rose-400', 'bg-amber-400', 'bg-sky-400', 'bg-indigo-400', 'bg-emerald-400'][box]}`} />
                <span className="text-slate-300">{label}</span>
                <span className="ml-auto font-bold">{boxCounts[box]}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Decks */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Học tiếp</h2>
          <Link to="/decks" className="text-sm font-semibold text-indigo-300 hover:text-indigo-200">
            Tất cả bộ từ →
          </Link>
        </div>
        <ul className="mt-4 flex flex-col gap-3">
          {decks.slice(0, 4).map((deck, i) => {
            const s = deckStats(deck)
            const c = deckColors[deck.color]
            return (
              <motion.li
                key={deck.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Link
                  to={`/decks/${deck.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.03] p-3 transition hover:border-white/15 hover:bg-white/[0.07]"
                >
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-2xl ${c.gradient}`}>
                    {deck.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold">{deck.name}</p>
                      <span className="shrink-0 text-xs text-slate-400">{s.progress}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className={`h-full rounded-full bg-gradient-to-r ${c.gradient}`}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${s.progress}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.2 }}
                      />
                    </div>
                  </div>
                  {s.due > 0 && (
                    <span className="hidden shrink-0 items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-300 sm:flex">
                      <BookIcon className="h-3.5 w-3.5" /> {s.due} cần ôn
                    </span>
                  )}
                </Link>
              </motion.li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}
