import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react'
import type { PanInfo } from 'motion/react'
import { useStore } from '../store/useStore'
import type { Word } from '../types'
import { isDue } from '../utils/srs'
import { speak } from '../utils/speech'
import Confetti from '../components/Confetti'
import { ArrowLeftIcon, CheckIcon, SpeakerIcon, XIcon } from '../components/Icons'
import { ghostButton, primaryButton } from '../components/ui'
import NotFound from './NotFound'

const SWIPE_DISTANCE = 120

function shuffle<T>(list: T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

interface FlashcardProps {
  word: Word
  flipped: boolean
  onFlip: () => void
  onAnswer: (remembered: boolean) => void
}

function Flashcard({ word, flipped, onFlip, onAnswer }: FlashcardProps) {
  // Drag the card left/right like a dating app: right = I know it, left = again
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-250, 250], [-18, 18])
  const knowOpacity = useTransform(x, [20, SWIPE_DISTANCE], [0, 1])
  const againOpacity = useTransform(x, [-SWIPE_DISTANCE, -20], [1, 0])

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > SWIPE_DISTANCE) onAnswer(true)
    else if (info.offset.x < -SWIPE_DISTANCE) onAnswer(false)
  }

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.85, opacity: 0, y: 40 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
    >
      <motion.span style={{ opacity: knowOpacity }} className="absolute left-6 top-6 z-20 rotate-[-12deg] rounded-xl border-4 border-emerald-400 px-3 py-1 text-xl font-black text-emerald-300">
        NHỚ RỒI
      </motion.span>
      <motion.span style={{ opacity: againOpacity }} className="absolute right-6 top-6 z-20 rotate-[12deg] rounded-xl border-4 border-rose-400 px-3 py-1 text-xl font-black text-rose-300">
        HỌC LẠI
      </motion.span>

      {/* 3D flip: the inner box rotates 180°, front and back are hidden when facing away */}
      <div className="h-full w-full [perspective:1400px]" onClick={onFlip}>
        <motion.div
          className="relative h-full w-full [transform-style:preserve-3d]"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        >
          {/* Front */}
          <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] border border-white/15 bg-gradient-to-br from-indigo-600/50 via-slate-900/90 to-fuchsia-600/40 p-8 text-center shadow-2xl shadow-indigo-500/20 backdrop-blur-xl">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold italic text-indigo-200">{word.partOfSpeech}</span>
            <h2 className="mt-6 text-5xl font-extrabold tracking-tight sm:text-6xl">{word.term}</h2>
            {word.phonetic && <p className="mt-3 text-lg text-slate-300">{word.phonetic}</p>}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                speak(word.term)
              }}
              aria-label={`Nghe phát âm ${word.term}`}
              className="mt-6 grid h-14 w-14 place-items-center rounded-full bg-white/10 ring-1 ring-white/20 transition hover:scale-110 hover:bg-white/20"
            >
              <SpeakerIcon className="h-6 w-6" />
            </button>
            <p className="absolute bottom-6 text-sm text-slate-400">Chạm để lật thẻ · phím Space</p>
          </div>

          {/* Back */}
          <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] border border-white/15 bg-gradient-to-br from-fuchsia-600/40 via-slate-900/90 to-amber-500/30 p-8 text-center shadow-2xl backdrop-blur-xl [transform:rotateY(180deg)]">
            <p className="text-sm font-semibold uppercase tracking-widest text-fuchsia-200">{word.term}</p>
            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">{word.meaning}</h2>
            {word.example && <p className="mt-6 max-w-md border-l-2 border-amber-300/60 pl-4 text-left italic text-slate-200">“{word.example}”</p>}
            <p className="absolute bottom-6 text-sm text-slate-400">Vuốt → nếu đã nhớ, ← nếu chưa</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default function Study() {
  const { id = '' } = useParams()
  const deck = useStore((s) => s.decks.find((d) => d.id === id))
  const reviewWord = useStore((s) => s.reviewWord)

  // Build the queue once when the page opens: due words first, or all words if nothing is due
  const [queue, setQueue] = useState<Word[]>(() => {
    if (!deck) return []
    const due = deck.words.filter(isDue)
    return shuffle(due.length > 0 ? due : deck.words)
  })
  const [total] = useState(queue.length)
  const [flipped, setFlipped] = useState(false)
  const [results, setResults] = useState({ known: 0, again: 0 })

  const current = queue[0]
  const done = total > 0 && queue.length === 0

  const answer = useCallback(
    (remembered: boolean) => {
      if (!current || !deck) return
      reviewWord(deck.id, current.id, remembered)
      setResults((r) => (remembered ? { ...r, known: r.known + 1 } : { ...r, again: r.again + 1 }))
      setFlipped(false)
      // Forgotten words go to the back of the queue to try again in this session
      setQueue((q) => (remembered ? q.slice(1) : [...q.slice(1), q[0]]))
    },
    [current, deck, reviewWord],
  )

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (e.key === 'ArrowRight') answer(true)
      else if (e.key === 'ArrowLeft') answer(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answer])

  if (!deck) return <NotFound />

  if (done) {
    const accuracy = Math.round((results.known / Math.max(results.known + results.again, 1)) * 100)
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <Confetti />
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1, rotate: [0, -10, 10, 0] }} transition={{ type: 'spring', damping: 10 }} className="text-8xl">
          🏆
        </motion.div>
        <h1 className="mt-6 text-4xl font-extrabold">Hoàn thành buổi học!</h1>
        <p className="mt-2 text-slate-400">Bạn vừa ôn {total} từ trong bộ {deck.name}.</p>
        <div className="mt-8 grid w-full max-w-md grid-cols-3 gap-3">
          {[
            ['Đã nhớ', results.known, 'text-emerald-300'],
            ['Học lại', results.again, 'text-rose-300'],
            ['Chính xác', `${accuracy}%`, 'text-amber-300'],
          ].map(([label, value, color], i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
              <p className="text-sm text-slate-400">{label}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-8 flex gap-3">
          <Link to={`/quiz/${deck.id}`} className={primaryButton}>Làm bài kiểm tra</Link>
          <Link to="/dashboard" className={ghostButton}>Về trang tổng quan</Link>
        </div>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="py-24 text-center">
        <p className="text-xl font-bold">Bộ từ này chưa có từ nào.</p>
        <Link to={`/decks/${deck.id}`} className={`${primaryButton} mt-6`}>Thêm từ</Link>
      </div>
    )
  }

  const progress = ((total - queue.length) / total) * 100

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center gap-4">
        <Link to={`/decks/${deck.id}`} aria-label="Quay lại bộ từ" className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white">
          <ArrowLeftIcon />
        </Link>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-amber-300" animate={{ width: `${progress}%` }} transition={{ type: 'spring', damping: 20 }} />
        </div>
        <span className="text-sm font-bold text-slate-300">{total - queue.length}/{total}</span>
      </div>

      <div className="relative h-[26rem] sm:h-[28rem]">
        <AnimatePresence mode="popLayout">
          <Flashcard key={`${current.id}-${queue.length}`} word={current} flipped={flipped} onFlip={() => setFlipped((f) => !f)} onAnswer={answer} />
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={() => answer(false)} className="flex items-center justify-center gap-2 rounded-2xl bg-rose-500/15 py-4 font-bold text-rose-200 ring-1 ring-rose-400/30 transition hover:bg-rose-500/25">
          <XIcon /> Học lại <kbd className="hidden rounded bg-white/10 px-1.5 text-xs sm:inline">←</kbd>
        </motion.button>
        <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={() => answer(true)} className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500/15 py-4 font-bold text-emerald-200 ring-1 ring-emerald-400/30 transition hover:bg-emerald-500/25">
          <CheckIcon /> Nhớ rồi <kbd className="hidden rounded bg-white/10 px-1.5 text-xs sm:inline">→</kbd>
        </motion.button>
      </div>
    </div>
  )
}
