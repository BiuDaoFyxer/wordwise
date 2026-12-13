import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { primaryButton } from '../components/ui'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <motion.p animate={{ y: [0, -12, 0] }} transition={{ duration: 3, repeat: Infinity }} className="text-8xl font-black">
        <span className="bg-gradient-to-r from-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">404</span>
      </motion.p>
      <p className="mt-4 text-xl font-bold">Trang này không tồn tại</p>
      <Link to="/dashboard" className={`${primaryButton} mt-6`}>Về trang tổng quan</Link>
    </div>
  )
}
