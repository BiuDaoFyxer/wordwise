import { useEffect, useRef } from 'react'
import { animate, useInView } from 'motion/react'

// Counts up to `value` when it scrolls into view, and animates again when the value changes.
export default function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const previous = useRef(0)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    const controls = animate(previous.current, value, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${Math.round(v).toLocaleString('en-US')}${suffix}`
      },
    })
    previous.current = value
    return () => controls.stop()
  }, [inView, value, suffix])

  return <span ref={ref}>0{suffix}</span>
}
