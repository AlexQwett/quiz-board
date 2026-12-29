interface CategoryIntroProps {
  title: string
  /** Position of the category in the round, starting from 1. */
  number: number
  total: number
}

/** Presents one category of the round before the board opens. */
function CategoryIntro({ title, number, total }: CategoryIntroProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[4vh] p-[4vh] text-center">
      <h1 className="max-w-full text-[min(7vw,12vh)] leading-tight font-extrabold wrap-break-word text-stage-accent uppercase drop-shadow-lg">
        {title || `Категорія ${number}`}
      </h1>
      <p className="text-[min(2.5vw,4vh)] text-stage-muted">
        {number} з {total}
      </p>
    </div>
  )
}

export default CategoryIntro
