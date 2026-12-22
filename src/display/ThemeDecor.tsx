import { useState } from 'react'
import type { ThemeId } from '../types'

/**
 * Snow behind the content: the layer sits under everything else on the
 * game screen and never catches clicks, so it doesn't hide questions.
 */
export function ThemeBackground({ theme }: { theme: ThemeId }) {
  return theme === 'new-year' ? <Snowfall /> : null
}

/** A strip at the top of the game screen (takes its own space, covers nothing). */
export function ThemeTopStrip({ theme }: { theme: ThemeId }) {
  return theme === 'new-year' ? <Garland /> : null
}

const FLAKE_COUNT = 40

interface Flake {
  left: number // % of the width
  size: number // vh
  duration: number // s
  delay: number // s, negative: the flake is already mid-fall when the page opens
  opacity: number
}

function randomFlake(): Flake {
  const duration = 8 + Math.random() * 10
  return {
    left: Math.random() * 100,
    size: 1.5 + Math.random() * 2.5,
    duration,
    delay: -Math.random() * duration,
    opacity: 0.3 + Math.random() * 0.5,
  }
}

function Snowfall() {
  // Generated once, so flakes don't jump on every new snapshot from the host.
  const [flakes] = useState(() => Array.from({ length: FLAKE_COUNT }, randomFlake))

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      {flakes.map((flake, i) => (
        <span
          key={i}
          className="absolute top-0 text-white"
          style={{
            left: `${flake.left}%`,
            fontSize: `${flake.size}vh`,
            opacity: flake.opacity,
            animation: `snow-fall ${flake.duration}s linear ${flake.delay}s infinite`,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  )
}

const BULB_COLORS = ['#ef4444', '#facc15', '#22c55e', '#3b82f6']
const BULB_COUNT = 32

function Garland() {
  return (
    <div className="flex shrink-0 justify-between px-[1vw] py-[0.8vh]">
      {Array.from({ length: BULB_COUNT }, (_, i) => (
        <span
          key={i}
          className="size-[1.6vh] rounded-full"
          style={{
            backgroundColor: BULB_COLORS[i % BULB_COLORS.length],
            boxShadow: `0 0 1vh ${BULB_COLORS[i % BULB_COLORS.length]}`,
            // Neighbouring bulbs blink in turn.
            animation: `twinkle 1.6s ease-in-out ${(i % 4) * 0.4}s infinite`,
          }}
        />
      ))}
    </div>
  )
}
