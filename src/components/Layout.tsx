import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useStore } from '../store/useStore'
import { getLevel, getStreak } from '../utils/stats'
import Background from './Background'
import { FlameIcon, HomeIcon, LayersIcon, QuizIcon, SettingsIcon } from './Icons'

const NAV = [
  { to: '/dashboard', label: 'Tổng quan', icon: HomeIcon, end: true },
  { to: '/decks', label: 'Bộ từ', icon: LayersIcon, end: false },
  { to: '/quiz', label: 'Kiểm tra', icon: QuizIcon, end: false },
  { to: '/settings', label: 'Cài đặt', icon: SettingsIcon, end: false },
]

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="WordWise home">
      <motion.div
        whileHover={{ rotate: -8, scale: 1.08 }}
        className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-amber-400 text-sm font-black text-white shadow-lg shadow-fuchsia-500/30"
      >
        Ww
      </motion.div>
      <span className="text-xl font-extrabold tracking-tight">
        Word<span className="bg-gradient-to-r from-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">Wise</span>
      </span>
    </Link>
  )
}

export default function Layout() {
  const location = useLocation()
  const { xp, activity, userName } = useStore()
  const { level, current, needed } = getLevel(xp)
  const streak = getStreak(activity)

  return (
    <div className="min-h-screen lg:pl-72">
      <Background />
      {/* fades out the colour of the landing page's circle transition */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-[60] bg-gradient-to-br from-indigo-600 via-fuchsia-600 to-slate-950"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
      />

      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-white/10 bg-slate-950/60 p-6 backdrop-blur-xl lg:flex">
        <Logo />
        <nav className="mt-10 flex flex-col gap-1" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="relative">
              {({ isActive }) => (
                <span
                  className={`relative z-10 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    // layoutId makes the highlight slide between menu items
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-indigo-500/30 to-fuchsia-500/20 ring-1 ring-white/10"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Icon />
                  {label}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/10 p-5">
          <div className="flex items-center justify-between">
            <span className="truncate text-sm font-semibold text-slate-300">{userName || 'Bạn'} · Lv {level}</span>
            <span className="flex items-center gap-1 text-sm font-bold text-orange-300">
              <FlameIcon className="h-4 w-4" /> {streak} ngày
            </span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-amber-300"
              initial={{ width: 0 }}
              animate={{ width: `${(current / needed) * 100}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Còn {needed - current} XP nữa để lên level {level + 1}
          </p>
        </div>
      </aside>

      {/* Top bar (mobile) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-slate-950/70 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <span className="flex items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1.5 text-sm font-bold text-orange-300">
          <FlameIcon className="h-4 w-4" /> {streak}
        </span>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
        {/* Page transition */}
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom nav (mobile) */}
      <nav
        className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-4 rounded-3xl border border-white/10 bg-slate-900/80 p-1.5 backdrop-blur-xl lg:hidden"
        aria-label="Main"
      >
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            {({ isActive }) => (
              <span
                className={`relative flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold ${
                  isActive ? 'text-white' : 'text-slate-400'
                }`}
              >
                {isActive && (
                  <motion.span layoutId="mobile-nav-active" className="absolute inset-0 -z-10 rounded-2xl bg-white/10" />
                )}
                <Icon />
                {label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
