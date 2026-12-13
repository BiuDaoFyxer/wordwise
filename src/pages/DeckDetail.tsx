import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useStore } from '../store/useStore'
import type { NewWord } from '../store/useStore'
import type { PartOfSpeech } from '../types'
import { deckColors } from '../utils/colors'
import { lookupWord } from '../utils/dictionary'
import { speak } from '../utils/speech'
import { BOX_LABELS, isDue } from '../utils/srs'
import { deckStats } from '../utils/stats'
import Card from '../components/Card'
import { ArrowLeftIcon, BookIcon, PlusIcon, QuizIcon, SearchIcon, SparkIcon, SpeakerIcon, TrashIcon } from '../components/Icons'
import { ghostButton, inputClass, primaryButton } from '../components/ui'
import NotFound from './NotFound'

const POS: PartOfSpeech[] = ['noun', 'verb', 'adjective', 'adverb', 'phrase', 'other']
const BOX_STYLES = [
  'bg-slate-500/20 text-slate-300',
  'bg-rose-500/20 text-rose-300',
  'bg-amber-500/20 text-amber-300',
  'bg-sky-500/20 text-sky-300',
  'bg-indigo-500/20 text-indigo-300',
  'bg-emerald-500/20 text-emerald-300',
]
const EMPTY: NewWord = { term: '', meaning: '', phonetic: '', example: '', partOfSpeech: 'noun' }

export default function DeckDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const deck = useStore((s) => s.decks.find((d) => d.id === id))
  const { addWord, deleteWord, deleteDeck } = useStore()

  const [form, setForm] = useState<NewWord>(EMPTY)
  const [query, setQuery] = useState('')
  const [lookup, setLookup] = useState<{ loading: boolean; message: string | null }>({ loading: false, message: null })

  const words = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (deck?.words ?? []).filter((w) => !q || w.term.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q))
  }, [deck, query])

  if (!deck) return <NotFound />
  const s = deckStats(deck)
  const c = deckColors[deck.color]

  const update = (field: keyof NewWord, value: string) => setForm((f) => ({ ...f, [field]: value }))

  // Fill phonetic, part of speech and example from the free dictionary API
  const handleAutoFill = async () => {
    if (!form.term.trim()) return
    setLookup({ loading: true, message: null })
    try {
      const result = await lookupWord(form.term)
      setForm((f) => ({
        ...f,
        phonetic: result.phonetic ?? f.phonetic,
        partOfSpeech: result.partOfSpeech,
        example: result.example ?? f.example,
      }))
      setLookup({ loading: false, message: result.definition ? `Định nghĩa: ${result.definition}` : 'Đã điền từ từ điển' })
    } catch (err) {
      setLookup({ loading: false, message: err instanceof Error ? err.message : 'Không tra được từ này' })
    }
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!form.term.trim() || !form.meaning.trim()) return
    addWord(deck.id, { ...form, term: form.term.trim(), meaning: form.meaning.trim() })
    setForm(EMPTY)
    setLookup({ loading: false, message: null })
  }

  const handleDeleteDeck = () => {
    if (window.confirm(`Xóa bộ từ "${deck.name}" và toàn bộ từ bên trong?`)) {
      deleteDeck(deck.id)
      navigate('/decks')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Link to="/decks" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white">
        <ArrowLeftIcon className="h-4 w-4" /> Tất cả bộ từ
      </Link>

      {/* Header */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl sm:p-8">
        <div className={`pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br opacity-30 blur-3xl ${c.gradient}`} />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <motion.span
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 12 }}
              className={`grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-gradient-to-br text-4xl shadow-xl ${c.gradient}`}
            >
              {deck.emoji}
            </motion.span>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">{deck.name}</h1>
              <p className="text-slate-400">{deck.description}</p>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-300">
                <span><b className="text-white">{s.total}</b> từ</span>
                <span><b className="text-white">{s.mastered}</b> đã thuộc</span>
                <span><b className="text-rose-300">{s.due}</b> cần ôn hôm nay</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={`/study/${deck.id}`} className={`${primaryButton} ${s.total === 0 ? 'pointer-events-none opacity-50' : ''}`}>
              <BookIcon /> Học {s.due > 0 ? `(${s.due})` : ''}
            </Link>
            <Link to={`/quiz/${deck.id}`} className={`${ghostButton} ${s.total < 4 ? 'pointer-events-none opacity-50' : ''}`}>
              <QuizIcon /> Kiểm tra
            </Link>
            <button type="button" onClick={handleDeleteDeck} aria-label="Xóa bộ từ" className="rounded-2xl p-3 text-slate-400 ring-1 ring-white/10 hover:bg-rose-500/15 hover:text-rose-300">
              <TrashIcon />
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Add word */}
        <Card className="h-fit lg:sticky lg:top-8">
          <h2 className="text-lg font-bold">Thêm từ mới</h2>
          <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-3">
            <div className="flex gap-2">
              <label className="flex-1">
                <span className="sr-only">Từ tiếng Anh</span>
                <input required value={form.term} onChange={(e) => update('term', e.target.value)} placeholder="Từ tiếng Anh" className={inputClass} />
              </label>
              <button
                type="button"
                onClick={handleAutoFill}
                disabled={!form.term.trim() || lookup.loading}
                title="Tự điền phiên âm và ví dụ từ từ điển"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-fuchsia-500/15 px-3 text-sm font-bold text-fuchsia-200 ring-1 ring-fuchsia-400/30 transition hover:bg-fuchsia-500/25 disabled:opacity-40"
              >
                <motion.span animate={lookup.loading ? { rotate: 360 } : { rotate: 0 }} transition={lookup.loading ? { repeat: Infinity, duration: 1, ease: 'linear' } : {}}>
                  <SparkIcon className="h-4 w-4" />
                </motion.span>
                Tự điền
              </button>
            </div>
            <AnimatePresence>
              {lookup.message && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-xs text-fuchsia-200/80">
                  {lookup.message}
                </motion.p>
              )}
            </AnimatePresence>
            <label>
              <span className="sr-only">Nghĩa tiếng Việt</span>
              <input required value={form.meaning} onChange={(e) => update('meaning', e.target.value)} placeholder="Nghĩa tiếng Việt" className={inputClass} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label>
                <span className="sr-only">Phiên âm</span>
                <input value={form.phonetic} onChange={(e) => update('phonetic', e.target.value)} placeholder="/fəˈnetɪk/" className={inputClass} />
              </label>
              <label>
                <span className="sr-only">Từ loại</span>
                <select value={form.partOfSpeech} onChange={(e) => update('partOfSpeech', e.target.value)} className={`${inputClass} [&>option]:bg-slate-900`}>
                  {POS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              <span className="sr-only">Câu ví dụ</span>
              <textarea value={form.example} onChange={(e) => update('example', e.target.value)} placeholder="Câu ví dụ (không bắt buộc)" rows={2} className={`${inputClass} resize-none`} />
            </label>
            <button type="submit" className={primaryButton} disabled={!form.term.trim() || !form.meaning.trim()}>
              <PlusIcon /> Thêm từ
            </button>
          </form>
        </Card>

        {/* Word list */}
        <Card delay={0.1}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Danh sách từ ({deck.words.length})</h2>
            <label className="relative w-full sm:w-64">
              <span className="sr-only">Tìm từ</span>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm từ…" className={`${inputClass} py-2.5 pl-10`} />
            </label>
          </div>

          {words.length === 0 ? (
            <p className="py-16 text-center text-slate-400">{deck.words.length === 0 ? 'Chưa có từ nào, thêm từ đầu tiên nhé!' : 'Không tìm thấy từ phù hợp.'}</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              <AnimatePresence initial={false}>
                {words.map((w) => (
                  <motion.li
                    key={w.id}
                    layout
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
                    className="group flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3 transition hover:border-white/15 hover:bg-white/[0.06]"
                  >
                    <button
                      type="button"
                      onClick={() => speak(w.term)}
                      aria-label={`Nghe phát âm ${w.term}`}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-slate-300 transition hover:bg-indigo-500/30 hover:text-white"
                    >
                      <SpeakerIcon className="h-4 w-4" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-bold">{w.term}</span>
                        <span className="text-xs text-slate-500">{w.phonetic}</span>
                        <span className="text-xs italic text-slate-500">{w.partOfSpeech}</span>
                      </p>
                      <p className="truncate text-sm text-slate-300">{w.meaning}</p>
                    </div>
                    <span className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline ${BOX_STYLES[w.box]}`}>
                      {BOX_LABELS[w.box]}
                    </span>
                    {isDue(w) && <span className="h-2 w-2 shrink-0 rounded-full bg-rose-400" title="Cần ôn" />}
                    <button
                      type="button"
                      onClick={() => deleteWord(deck.id, w.id)}
                      aria-label={`Xóa ${w.term}`}
                      className="rounded-xl p-2 text-slate-500 opacity-100 transition hover:bg-rose-500/15 hover:text-rose-300 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
