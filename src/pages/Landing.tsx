import { useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { useStore } from '../store/useStore'
import StudyScene from '../components/landing/StudyScene'
import Modal from '../components/Modal'

const FEATURES = [
  { emoji: '🃏', title: 'Flashcard lật 3D', text: 'Lật thẻ xem nghĩa, vuốt phải nếu đã nhớ, vuốt trái để học lại.', color: 'from-indigo-100 to-violet-100' },
  { emoji: '🧠', title: 'Nhắc ôn đúng lúc', text: 'Từ nào sắp quên sẽ được nhắc ôn, từ đã thuộc thì lâu sau mới gặp lại.', color: 'from-pink-100 to-rose-100' },
  { emoji: '⚡', title: 'Quiz có đếm giờ', text: '10 câu, 15 giây mỗi câu, ghi điểm và lên level như chơi game.', color: 'from-amber-100 to-yellow-100' },
  { emoji: '🔊', title: 'Nghe phát âm', text: 'Bấm nút loa để nghe cách đọc chuẩn của từng từ.', color: 'from-emerald-100 to-teal-100' },
]

const STEPS = [
  { title: 'Chọn hoặc tạo bộ từ', text: 'Có sẵn bộ từ IT, giao tiếp, IELTS. Bạn cũng có thể tự tạo bộ từ riêng.' },
  { title: 'Học 10 phút mỗi ngày', text: 'Ôn bằng flashcard, giữ chuỗi ngày học và đạt mục tiêu mỗi ngày.' },
  { title: 'Kiểm tra và lên level', text: 'Làm quiz để biết mình nhớ đến đâu, nhận XP sau mỗi câu đúng.' },
]

const GOALS = [
  { value: 10, label: 'Nhẹ nhàng', note: '~5 phút/ngày' },
  { value: 20, label: 'Đều đặn', note: '~10 phút/ngày' },
  { value: 30, label: 'Chăm chỉ', note: '~15 phút/ngày' },
]

export default function Landing() {
  const navigate = useNavigate()
  const { userName, dailyGoal, setProfile } = useStore()
  const [askName, setAskName] = useState(false)
  const [name, setName] = useState(userName)
  const [goal, setGoal] = useState(dailyGoal)
  // Where the circle transition starts (the clicked button)
  const [wipe, setWipe] = useState<{ x: number; y: number } | null>(null)

  const enterApp = (x: number, y: number) => setWipe({ x, y })

  const handleStart = (e: MouseEvent<HTMLButtonElement>) => {
    if (userName) enterApp(e.clientX, e.clientY)
    else setAskName(true)
  }

  const handleSave = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setProfile(name.trim(), goal)
    setAskName(false)
    enterApp(window.innerWidth / 2, window.innerHeight / 2)
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-amber-50 via-rose-50 to-indigo-50 text-slate-800">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
            className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-amber-400 text-sm font-black text-white shadow-lg shadow-fuchsia-500/30"
          >
            Ww
          </motion.div>
          <span className="text-2xl font-extrabold tracking-tight text-slate-900">
            Word<span className="text-indigo-600">Wise</span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleStart}
          className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:scale-105 hover:bg-indigo-600"
        >
          {userName ? 'Vào học' : 'Đăng ký học'}
        </button>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-6 text-center sm:pt-10">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-indigo-600 shadow-sm ring-1 ring-indigo-100"
        >
          ✨ Học từ vựng tiếng Anh mỗi ngày
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', damping: 18 }}
          className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-6xl"
        >
          {userName ? (
            <>
              Chào {userName}! <br />
              <span className="animate-gradient bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">Hôm nay học gì nào?</span>
            </>
          ) : (
            <>
              Học tiếng Anh <br />
              <span className="animate-gradient bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">vui như đi chơi</span>
            </>
          )}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mx-auto mt-5 max-w-xl text-lg text-slate-600"
        >
          WordWise giúp bạn nhớ từ vựng lâu hơn với flashcard, quiz và lịch ôn tập thông minh. Chỉ cần 10 phút mỗi ngày.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-8 flex flex-wrap justify-center gap-3"
        >
          <motion.button
            type="button"
            onClick={handleStart}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            className="relative overflow-hidden rounded-full bg-gradient-to-r from-indigo-600 to-fuchsia-500 px-8 py-4 text-base font-extrabold text-white shadow-xl shadow-fuchsia-500/30"
          >
            <motion.span
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              animate={{ x: ['-120%', '120%'] }}
              transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1 }}
            />
            <span className="relative">{userName ? 'Tiếp tục học →' : 'Bắt đầu học miễn phí →'}</span>
          </motion.button>
          <a href="#how" className="rounded-full bg-white px-8 py-4 text-base font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50">
            Xem cách học
          </a>
        </motion.div>
      </section>

      {/* Animated scene */}
      <motion.section
        initial={{ opacity: 0, y: 60, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.5, type: 'spring', damping: 20 }}
        className="mx-auto max-w-6xl px-5"
      >
        <StudyScene />
      </motion.section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Mọi thứ bạn cần để nhớ từ lâu hơn</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -8, rotate: i % 2 ? 1 : -1 }}
              className={`rounded-3xl bg-gradient-to-br ${f.color} p-6 shadow-sm ring-1 ring-white`}
            >
              <motion.span
                className="inline-block text-4xl"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
              >
                {f.emoji}
              </motion.span>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-4xl scroll-mt-10 px-5 pb-20">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Học trong 3 bước</h2>
        <ol className="relative mt-10 flex flex-col gap-6">
          <div className="absolute bottom-6 left-7 top-6 w-1 rounded-full bg-gradient-to-b from-indigo-300 via-fuchsia-300 to-amber-300" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative flex items-start gap-5"
            >
              <span className="z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-xl font-black text-indigo-600 shadow-md ring-4 ring-indigo-50">
                {i + 1}
              </span>
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
                <h3 className="text-lg font-extrabold text-slate-900">{s.title}</h3>
                <p className="mt-1 text-slate-600">{s.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-amber-500 px-6 py-12 text-center text-white"
        >
          <motion.div
            className="pointer-events-none absolute -left-10 -top-10 text-9xl opacity-20"
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            aria-hidden="true"
          >
            ✦
          </motion.div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">Sẵn sàng học từ mới đầu tiên chưa?</h2>
          <p className="mt-2 text-white/85">Không cần đăng ký tài khoản, dữ liệu được lưu ngay trên trình duyệt của bạn.</p>
          <button
            type="button"
            onClick={handleStart}
            className="mt-6 rounded-full bg-white px-8 py-4 font-extrabold text-indigo-700 shadow-lg transition hover:scale-105"
          >
            Học ngay
          </button>
        </motion.div>
      </section>

     

      {/* Onboarding: ask the learner's name and daily goal */}
      <Modal open={askName} title="Chào bạn! 👋" onClose={() => setAskName(false)}>
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-300">
            Bạn muốn WordWise gọi bạn là gì?
            <input
              autoFocus
              required
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Duy"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/20"
            />
          </label>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-slate-300">Mục tiêu mỗi ngày</legend>
            <div className="grid grid-cols-3 gap-2">
              {GOALS.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  aria-pressed={goal === g.value}
                  onClick={() => setGoal(g.value)}
                  className={`rounded-2xl p-3 text-center transition ${goal === g.value ? 'bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
                >
                  <span className="block font-bold">{g.label}</span>
                  <span className="block text-xs opacity-80">{g.note}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="submit"
            disabled={!name.trim()}
            className="rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 py-3.5 font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
          >
            Bắt đầu thôi 🚀
          </button>
        </form>
      </Modal>

      {/* Circle wipe into the app */}
      {wipe && (
        <motion.div
          className="fixed inset-0 z-[60] bg-gradient-to-br from-indigo-600 via-fuchsia-600 to-slate-950"
          initial={{ clipPath: `circle(0px at ${wipe.x}px ${wipe.y}px)` }}
          animate={{ clipPath: `circle(150% at ${wipe.x}px ${wipe.y}px)` }}
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          onAnimationComplete={() => navigate('/dashboard')}
        />
      )}
    </div>
  )
}
