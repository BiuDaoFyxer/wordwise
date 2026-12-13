import { useState } from 'react'
import { motion } from 'motion/react'
import { useStore } from '../store/useStore'
import Card from '../components/Card'
import { ghostButton, inputClass } from '../components/ui'

const GOALS = [10, 20, 30, 50]

export default function Settings() {
  const { dailyGoal, setDailyGoal, resetProgress, loadDemoData, quizResults, userName, setProfile, decks } = useStore()
  const [name, setName] = useState(userName)
  const [message, setMessage] = useState<string | null>(null)

  const flash = (text: string) => {
    setMessage(text)
    setTimeout(() => setMessage(null), 2500)
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Cài đặt</h1>

      <Card>
        <h2 className="text-lg font-bold">Tên của bạn</h2>
        <form
          className="mt-3 flex gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            setProfile(name.trim(), dailyGoal)
            flash('Đã lưu tên')
          }}
        >
          <label className="flex-1">
            <span className="sr-only">Tên của bạn</span>
            <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="Tên của bạn" />
          </label>
          <button type="submit" className={ghostButton}>Lưu</button>
        </form>
      </Card>

      <Card>
        <h2 className="text-lg font-bold">Mục tiêu mỗi ngày</h2>
        <p className="text-sm text-slate-400">Mỗi ngày bạn muốn ôn bao nhiêu lượt?</p>
        <div className="mt-4 grid grid-cols-4 gap-3">
          {GOALS.map((goal) => (
            <button
              key={goal}
              type="button"
              aria-pressed={dailyGoal === goal}
              onClick={() => setDailyGoal(goal)}
              className={`relative rounded-2xl py-4 font-bold transition ${dailyGoal === goal ? 'text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
            >
              {dailyGoal === goal && <motion.span layoutId="goal-active" className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500" />}
              {goal}
              <span className="block text-xs font-medium opacity-70">{goal >= 50 ? 'Siêu tốc' : goal >= 30 ? 'Chăm chỉ' : goal >= 20 ? 'Đều đặn' : 'Nhẹ nhàng'}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card delay={0.05}>
        <h2 className="text-lg font-bold">Bài kiểm tra gần đây</h2>
        {quizResults.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">Chưa làm bài kiểm tra nào.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {quizResults.slice(0, 5).map((r, i) => (
              <li key={i} className="flex justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm">
                <span className="text-slate-300">{r.date} · {r.deckId === 'all' ? 'Tất cả bộ từ' : (decks.find((d) => d.id === r.deckId)?.name ?? 'Bộ từ đã xóa')}</span>
                <span className="font-bold">{r.score}/{r.total}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card delay={0.1}>
        <h2 className="text-lg font-bold">Dữ liệu</h2>
        <p className="text-sm text-slate-400">Mọi dữ liệu được lưu ngay trên trình duyệt này (localStorage).</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className={ghostButton}
            onClick={() => {
              if (window.confirm('Xóa toàn bộ tiến độ học? Các từ vựng vẫn được giữ lại.')) {
                resetProgress()
                flash('Đã xóa tiến độ')
              }
            }}
          >
            Xóa tiến độ
          </button>
          <button
            type="button"
            className={ghostButton}
            onClick={() => {
              if (window.confirm('Thay toàn bộ dữ liệu bằng các bộ từ mẫu?')) {
                loadDemoData()
                flash('Đã nạp dữ liệu mẫu')
              }
            }}
          >
            Nạp dữ liệu mẫu
          </button>
        </div>
        {message && <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-sm font-semibold text-emerald-300">{message} ✓</motion.p>}
      </Card>
    </div>
  )
}
