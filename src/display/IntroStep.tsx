import type { ReactNode } from 'react'

/**
 * Smooth appearance of one round intro step (round title or category).
 * With "reduce motion" on in the system, the content just appears.
 */
function IntroStep({ children }: { children: ReactNode }) {
  return (
    <div className="h-full motion-safe:animate-[intro-in_0.7s_ease-out_both]">{children}</div>
  )
}

export default IntroStep
