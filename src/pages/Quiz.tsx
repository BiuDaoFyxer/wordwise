import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useStore } from '../store/useStore'
import type { Word } from '../types'
import { deckColors } from '../utils/colors'
import { speak } from '../utils/speech'
import Confetti from '../components/Confetti'
import { ArrowLeftIcon, BoltIcon, CheckIcon, SpeakerIcon, XIcon } from '../components/Icons'
import { ghostButton, primaryButton } from '../components/ui'

const QUESTION_COUNT = 10
const SECONDS_PER_QUESTION = 15

interface Question {
  word: Word
  direction: 'en-vi' | 'vi-en'
  options: string[]
  answer: string
}

const shuffle = <T,>(list: T[]) => [...list].sort(() => Math.random() - 0.5)

function buildQuestions(words: Word[], pool: Word[]): Question[] {
  return shuffle(words)
    .slice(0, QUESTION_COUNT)
    .map((word) => {
      const direction = Math.random() > 0.5 ? 'en-vi' : 'vi-en'
      const pick = (w: Word) => (direction === 'en-vi' ? w.meaning : w.term)
      const wrong = shuffle(pool.filter((w) => w.id !== word.id).map(pick))
        .filter((v, i, arr) => v !== pick(word) && arr.indexOf(v) === i)
        .slice(0, 3)
      return { word, direction, answer: pick(word), options: shuffle([pick(word), ...wrong]) }
    })
}

/** /quiz — choose which deck to be quizzed on */
export function QuizPicker() {
  const decks = useStore((s) => s.decks)
  const total = decks.reduce((n, d) => n + d.words.length, 0)

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Kiểm tra nhanh ⚡</h1>
        <p className="mt-1 text-slate-400">
          {QUESTION_COUNT} câu · {SECONDS_PER_QUESTION} giây mỗi câu · mỗi câu đúng được 15 XP
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -6, scale: 1.02 }}>
          <Link
            to="/quiz/all"
            className={`flex h-full flex-col rounded-3xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-amber-400 p-6 shadow-xl shadow-fuchsia-500/20 ${total < 4 ? 'pointer-events-none opacity-50' : ''}`}
          >
            <span className="text-4xl">🎲</span>
            <h2 className="mt-4 text-xl font-extrabold">Trộn tất cả bộ từ</h2>
            <p className="mt-1 text-sm text-white/80">{total} từ để ra đề</p>
          </Link>
        </motion.div>
        {decks.map((deck, i) => (
          <motion.div key={deck.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i + 1) * 0.07 }} whileHover={{ y: -6 }}>
            <Link
              to={`/quiz/${deck.id}`}
              className={`flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl transition hover:border-white/25 ${deck.words.length < 4 ? 'pointer-events-none opacity-40' : ''}`}
            >
              <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br text-2xl ${deckColors[deck.color].gradient}`}>{deck.emoji}</span>
              <h2 className="mt-4 text-xl font-bold">{deck.name}</h2>
              <p className="mt-1 text-sm text-slate-400">{deck.words.length < 4 ? 'Cần ít nhất 4 từ' : `${deck.words.length} từ`}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/** /quiz/:id — the quiz itself */
export default function Quiz() {
  const { id = 'all' } = useParams()
  const navigate = useNavigate()
  const decks = useStore((s) => s.decks)
  const saveQuizResult = useStore((s) => s.saveQuizResult)

  const pool = useMemo(() => decks.flatMap((d) => d.words), [decks])
  const deck = decks.find((d) => d.id === id)
  const source = id === 'all' ? pool : deck?.words ?? []

  const [round, setRound] = useState(0) // bump to restart
  const questions = useMemo(() => buildQuestions(source, pool), [round]) // eslint-disable-line react-hooks/exhaustive-deps
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [mistakes, setMistakes] = useState<Question[]>([])
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION)

  const question = questions[index]
  const finished = index >= questions.length

  // Countdown: one tick per second while the question is unanswered
  useEffect(() => {
    if (finished || selected !== null) return
    if (timeLeft === 0) {
      choose('') // time is up -> counts as wrong
      return
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  // Save the result once at the end
  useEffect(() => {
    if (finished && questions.length > 0) saveQuizResult({ deckId: id, score, total: questions.length })
  }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps

  function choose(option: string) {
    if (selected !== null || !question) return
    setSelected(option || '__timeout__')
    const correct = option === question.answer
    if (correct) {
      setScore((s) => s + 1)
      setCombo((c) => c + 1)
    } else {
      setCombo(0)
      setMistakes((m) => [...m, question])
    }
    if (question.direction === 'vi-en' || correct) speak(question.word.term)
    setTimeout(() => {
      setSelected(null)
      setTimeLeft(SECONDS_PER_QUESTION)
      setIndex((i) => i + 1)
    }, 1300)
  }

  const restart = () => {
    setRound((r) => r + 1)
    setIndex(0)
    setScore(0)
    setCombo(0)
    setMistakes([])
    setSelected(null)
    setTimeLeft(SECONDS_PER_QUESTION)
  }

  if (source.length < 4) {
    return (
      <div className="py-24 text-center">
        <p className="text-xl font-bold">Cần ít nhất 4 từ để làm bài kiểm tra.</p>
        <button type="button" onClick={() => navigate(-1)} className={`${ghostButton} mt-6`}>Quay lại</button>
      </div>
    )
  }

  if (finished) {
    const percent = Math.round((score / questions.length) * 100)
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center py-8 text-center">
        {percent >= 70 && <Confetti />}
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 10 }} className="text-8xl">
          {percent >= 90 ? '🌟' : percent >= 70 ? '🎉' : percent >= 40 ? '💪' : '📖'}
        </motion.div>
        <h1 className="mt-4 text-4xl font-extrabold">{percent >= 70 ? 'Xuất sắc!' : 'Cố lên, luyện thêm chút nữa nhé!'}</h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-4 text-6xl font-black">
          <span className="animate-gradient bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
            {score}/{questions.length}
          </span>
        </motion.p>
        <p className="mt-2 flex items-center gap-1 font-bold text-amber-300">
          <BoltIcon className="h-5 w-5" /> +{score * 15} XP
        </p>

        {mistakes.length > 0 && (
          <div className="mt-8 w-full rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-left">
            <h2 className="font-bold">Xem lại các câu sai</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {mistakes.map((q) => (
                <li key={q.word.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-4 py-3 text-sm">
                  <span className="font-bold">{q.word.term}</span>
                  <span className="text-right text-slate-300">{q.word.meaning}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 flex gap-3">
          <button type="button" onClick={restart} className={primaryButton}>Làm lại</button>
          <Link to="/quiz" className={ghostButton}>Chọn bộ khác</Link>
        </div>
      </div>
    )
  }

  const prompt = question.direction === 'en-vi' ? question.word.term : question.word.meaning

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center gap-4">
        <Link to="/quiz" aria-label="Thoát bài kiểm tra" className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white">
          <ArrowLeftIcon />
        </Link>
        <div className="flex flex-1 gap-1.5">
          {questions.map((_, i) => (
            <div key={i} className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${i < index ? 'bg-gradient-to-r from-indigo-400 to-fuchsia-400' : i === index ? 'bg-white/40' : 'bg-white/10'}`} />
          ))}
        </div>
        <AnimatePresence>
          {combo >= 2 && (
            <motion.span key={combo} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="rounded-full bg-orange-500/20 px-3 py-1 text-sm font-black text-orange-300">
              🔥 x{combo}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col gap-6"
        >
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-indigo-600/40 via-slate-900/80 to-fuchsia-600/30 p-8 text-center backdrop-blur-xl">
            {/* time bar */}
            <div
              className={`absolute left-0 top-0 h-1.5 transition-[width] duration-1000 ease-linear ${timeLeft <= 5 ? 'bg-rose-400' : 'bg-amber-300'}`}
              style={{ width: `${((timeLeft - (selected ? 0 : 1)) / SECONDS_PER_QUESTION) * 100}%` }}
            />
            <p className="text-sm font-semibold text-indigo-200">
              Câu {index + 1}/{questions.length} · {question.direction === 'en-vi' ? 'Từ này nghĩa là gì?' : 'Từ tiếng Anh nào có nghĩa này?'}
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <h2 className="text-3xl font-extrabold sm:text-5xl">{prompt}</h2>
              {question.direction === 'en-vi' && (
                <button type="button" onClick={() => speak(question.word.term)} aria-label="Nghe phát âm" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                  <SpeakerIcon />
                </button>
              )}
            </div>
            <p className={`mt-3 text-sm font-bold ${timeLeft <= 5 ? 'text-rose-300' : 'text-slate-400'}`}>{selected ? ' ' : `${timeLeft}s`}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {question.options.map((option, i) => {
              const isAnswer = option === question.answer
              const isPicked = option === selected
              const state = selected === null ? 'idle' : isAnswer ? 'correct' : isPicked ? 'wrong' : 'dim'
              return (
                <motion.button
                  key={option}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => choose(option)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={state === 'wrong' ? { opacity: 1, y: 0, x: [0, -10, 10, -6, 6, 0] } : { opacity: state === 'dim' ? 0.4 : 1, y: 0, scale: state === 'correct' ? 1.03 : 1 }}
                  transition={{ delay: selected ? 0 : i * 0.06 }}
                  whileHover={selected === null ? { scale: 1.03 } : undefined}
                  whileTap={selected === null ? { scale: 0.97 } : undefined}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left font-semibold transition-colors ${
                    state === 'correct'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                      : state === 'wrong'
                        ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                        : 'border-white/10 bg-white/[0.04] hover:border-indigo-400/60 hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/10 text-sm font-black">
                    {state === 'correct' ? <CheckIcon className="h-4 w-4" /> : state === 'wrong' ? <XIcon className="h-4 w-4" /> : 'ABCD'[i]}
                  </span>
                  {option}
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="text-center text-sm text-slate-400">
        Điểm: <b className="text-white">{score}</b>
      </p>
    </div>
  )
}
