import { motion } from 'motion/react'

export interface StudentLook {
  skin: string
  hair: string
  shirt: string
  pants: string
  shoes: string
}

interface Props {
  look: StudentLook
  /** run = fast steps with swinging arms, walk = slow steps */
  mode: 'run' | 'walk'
  accessory: 'backpack' | 'book' | 'headphones'
  hairStyle?: 'short' | 'long' | 'bun'
  className?: string
}

/**
 * A simple drawn student, built from SVG shapes.
 * Each arm and leg is a group that rotates around its joint (shoulder / hip),
 * which makes the walking and running cycle.
 */
export default function Student({ look, mode, accessory, hairStyle = 'short', className }: Props) {
  const step = mode === 'run' ? 0.55 : 1.1
  const legSwing = mode === 'run' ? 38 : 22
  const armSwing = mode === 'run' ? 45 : 20
  const loop = { duration: step, repeat: Infinity, ease: 'easeInOut' as const }
  // Rotate around the top-centre of the limb (the joint)
  const joint = { transformBox: 'fill-box' as const, transformOrigin: '50% 6%' }

  const leg = (from: number) => (
    <motion.g style={joint} animate={{ rotate: [from, -from, from] }} transition={loop}>
      <rect x="54" y="118" width="13" height="56" rx="6.5" fill={look.pants} />
      <rect x="51" y="168" width="22" height="10" rx="5" fill={look.shoes} />
    </motion.g>
  )

  const arm = (from: number, behind = false) => (
    <motion.g style={joint} animate={{ rotate: [from, -from, from] }} transition={loop}>
      <rect x="55" y="68" width="11" height="50" rx="5.5" fill={behind ? shade(look.shirt) : look.shirt} />
      <circle cx="60.5" cy="118" r="6" fill={look.skin} />
    </motion.g>
  )

  return (
    <motion.svg
      viewBox="0 0 120 190"
      className={className}
      aria-hidden="true"
      // body bounces twice per step cycle
      animate={{ y: [0, mode === 'run' ? -6 : -3, 0] }}
      transition={{ duration: step / 2, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* shadow */}
      <ellipse cx="60" cy="184" rx="26" ry="4" fill="rgba(15,23,42,0.15)" />

      {/* back limbs */}
      {leg(-legSwing)}
      {accessory !== 'book' && arm(armSwing, true)}

      {/* backpack */}
      {accessory === 'backpack' && (
        <g>
          <rect x="30" y="68" width="24" height="40" rx="8" fill="#f97316" />
          <rect x="33" y="82" width="18" height="12" rx="4" fill="#fdba74" />
        </g>
      )}

      {/* body */}
      <rect x="44" y="64" width="34" height="58" rx="14" fill={look.shirt} />
      <path d="M52 66 Q61 74 70 66" stroke={shade(look.shirt)} strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* head */}
      <rect x="56" y="52" width="10" height="14" rx="4" fill={look.skin} />
      <circle cx="62" cy="38" r="20" fill={look.skin} />
      {hairStyle === 'short' && <path d="M42 36 Q42 14 62 16 Q84 16 82 36 Q76 26 62 27 Q50 27 42 36Z" fill={look.hair} />}
      {hairStyle === 'long' && (
        <>
          <path d="M41 40 Q40 14 62 15 Q85 15 83 40 Q78 26 62 27 Q48 27 41 40Z" fill={look.hair} />
          <path d="M42 34 Q36 56 46 62 L50 40Z" fill={look.hair} />
        </>
      )}
      {hairStyle === 'bun' && (
        <>
          <circle cx="50" cy="16" r="9" fill={look.hair} />
          <path d="M42 36 Q42 15 62 16 Q84 16 82 36 Q76 26 62 27 Q50 27 42 36Z" fill={look.hair} />
        </>
      )}
      {/* face, looking right */}
      <circle cx="70" cy="38" r="2.2" fill="#1e293b" />
      <path d="M68 46 Q72 49 76 45" stroke="#1e293b" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="74" cy="43" r="3" fill="#fda4af" opacity="0.6" />

      {accessory === 'headphones' && (
        <g>
          <path d="M44 34 Q46 12 62 12 Q80 12 81 34" stroke="#6366f1" strokeWidth="4" fill="none" />
          <rect x="40" y="32" width="9" height="14" rx="4" fill="#6366f1" />
        </g>
      )}

      {/* front limbs */}
      {leg(legSwing)}
      {accessory === 'book' ? (
        // arms held forward, holding an open book
        <g>
          <rect x="62" y="70" width="11" height="34" rx="5.5" fill={look.shirt} transform="rotate(-60 67 72)" />
          <path d="M84 70 L98 64 L98 86 L84 92Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <path d="M84 70 L72 64 L72 86 L84 92Z" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="90" cy="84" r="5.5" fill={look.skin} />
        </g>
      ) : (
        arm(-armSwing)
      )}
    </motion.svg>
  )
}

// Slightly darker version of a hex colour, for the limbs behind the body
function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.max(0, (n >> 16) - 30)
  const g = Math.max(0, ((n >> 8) & 255) - 30)
  const b = Math.max(0, (n & 255) - 30)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}
