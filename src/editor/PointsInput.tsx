import { useState } from 'react'

interface PointsInputProps {
  value: number
  onChange: (value: number) => void
}

/**
 * Number input for points. Keeps a text draft so the field can be temporarily
 * empty while typing; only whole numbers > 0 are passed to onChange.
 * On blur an invalid draft is replaced with the last valid value.
 */
function PointsInput({ value, onChange }: PointsInputProps) {
  const [draft, setDraft] = useState(String(value))

  function handleChange(text: string) {
    setDraft(text)
    const number = Number(text)
    if (text.trim() !== '' && Number.isInteger(number) && number > 0) {
      onChange(number)
    }
  }

  return (
    <input
      type="number"
      min={1}
      step={100}
      value={draft}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={() => setDraft(String(value))}
      aria-label="Бали"
      className="w-24 rounded-md border border-slate-300 px-2 py-1 font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
    />
  )
}

export default PointsInput
