import { Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import Decks from './pages/Decks'
import DeckDetail from './pages/DeckDetail'
import Study from './pages/Study'
import Quiz, { QuizPicker } from './pages/Quiz'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    // reducedMotion="user" turns animations down for people who ask for less motion in their OS
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/decks" element={<Decks />} />
          <Route path="/decks/:id" element={<DeckDetail />} />
          <Route path="/study/:id" element={<Study />} />
          <Route path="/quiz" element={<QuizPicker />} />
          <Route path="/quiz/:id" element={<Quiz />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MotionConfig>
  )
}
