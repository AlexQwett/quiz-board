import type { ReactNode } from 'react'

interface SplashProps {
  title: ReactNode
  subtitle?: ReactNode
}

/** Big centered text: round intro, pause, waiting screen. */
function Splash({ title, subtitle }: SplashProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[2vh] p-[4vh] text-center">
      <h1 className="text-[min(9vw,14vh)] leading-tight font-extrabold text-stage-accent drop-shadow-lg">
        {title}
      </h1>
      {subtitle && <p className="text-[min(4vw,6vh)] text-stage-muted">{subtitle}</p>}
    </div>
  )
}

export default Splash
