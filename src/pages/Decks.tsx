import { useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useMotionTemplate, useMotionValue } from 'motion/react'
import { useStore } from '../store/useStore'
import type { Deck, DeckColor } from '../types'
import { deckColors } from '../utils/colors'
import { deckStats } from '../utils/stats'
import Modal from '../components/Modal'
import { PlusIcon } from '../components/Icons'
import { inputClass, primaryButton } from '../components/ui'

const EMOJIS = ['📘', '💻', '☕', '🎓', '✈️', '💼', '🎬', '🍜', '🧪', '🎵']
const COLORS = Object.keys(deckColors) as DeckColor[]

function DeckCard({ deck, index }: { deck: Deck; index: number }) {
  const s = deckStats(deck)
  const c = deckColors[deck.color]
  // Spotlight that follows the mouse
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spotlight = useMotionTemplate`radial-gradient(300px circle at ${x}px ${y}px, rgba(255,255,255,0.10), transparent 70%)`
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    x.set(e.clientX - r.left)
    y.set(e.clientY - r.top)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.07, type: 'spring', damping: 20 }}
      whileHover={{ y: -6 }}
    >
      <Link
        to={`/decks/${deck.id}`}
        onMouseMove={onMove}
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl transition hover:border-white/20"
      >
        <motion.div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100" style={{ background: spotlight }} />
        <div className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br opacity-30 blur-2xl ${c.gradient}`} />

        <span className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-3xl shadow-lg ${c.gradient}`}>{deck.emoji}</span>
        <h2 className="mt-5 text-xl font-bold">{deck.name}</h2>
        <p className="mt-1 line-clamp-2 text-sm text-slate-400">{deck.description || 'Chưa có mô tả'}</p>

        <div className="mt-6 flex items-center gap-4 text-sm">
          <span className="text-slate-300">
            <b className="text-white">{s.total}</b> từ
          </span>
          {s.due > 0 && <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-300">{s.due} cần ôn</span>}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className={`h-full rounded-full bg-gradient-to-r ${c.gradient}`}
              initial={{ width: 0 }}
              animate={{ width: `${s.progress}%` }}
              transition={{ duration: 1, delay: 0.3 + index * 0.07 }}
            />
          </div>
          <span className={`text-xs font-bold ${c.text}`}>{s.progress}%</span>
        </div>
      </Link>
    </motion.div>
  )
}

export default function Decks() {
  const { decks, addDeck } = useStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [emoji, setEmoji] = useState(EMOJIS[0])
  const [color, setColor] = useState<DeckColor>('indigo')

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    const id = addDeck({ name: name.trim(), description: description.trim(), emoji, color })
    setOpen(false)
    setName('')
    setDescription('')
    navigate(`/decks/${id}`)
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Bộ từ của bạn</h1>
          <p className="mt-1 text-slate-400">Gom từ theo chủ đề và học bằng flashcard.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={primaryButton}>
          <PlusIcon /> Tạo bộ từ
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {decks.map((deck, i) => (
          <DeckCard key={deck.id} deck={deck} index={i} />
        ))}
        <motion.button
          type="button"
          onClick={() => setOpen(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: decks.length * 0.07 }}
          whileHover={{ scale: 1.02 }}
          className="grid min-h-60 place-items-center rounded-3xl border-2 border-dashed border-white/15 text-slate-400 transition hover:border-indigo-400/60 hover:text-white"
        >
          <span className="flex flex-col items-center gap-2 font-semibold">
            <PlusIcon className="h-8 w-8" /> Tạo bộ từ mới
          </span>
        </motion.button>
      </div>

      <Modal open={open} title="Tạo bộ từ mới" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-300">
            Tên bộ từ
            <input autoFocus required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Tiếng Anh du lịch" className={inputClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-300">
            Mô tả
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Bộ từ này về chủ đề gì?" className={inputClass} />
          </label>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-slate-300">Biểu tượng</legend>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  aria-pressed={emoji === e}
                  aria-label={`Icon ${e}`}
                  onClick={() => setEmoji(e)}
                  className={`grid h-11 w-11 place-items-center rounded-xl text-xl transition ${emoji === e ? 'bg-white/20 ring-2 ring-indigo-400' : 'bg-white/5 hover:bg-white/10'}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-slate-300">Màu sắc</legend>
            <div className="flex gap-3">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={color === c}
                  aria-label={`Color ${c}`}
                  onClick={() => setColor(c)}
                  className={`h-10 w-10 rounded-full bg-gradient-to-br transition ${deckColors[c].gradient} ${color === c ? 'scale-110 ring-4 ring-white/40' : 'opacity-70 hover:opacity-100'}`}
                />
              ))}
            </div>
          </fieldset>
          <button type="submit" className={`${primaryButton} mt-2`} disabled={!name.trim()}>
            Tạo bộ từ
          </button>
        </form>
      </Modal>
    </div>
  )
}
