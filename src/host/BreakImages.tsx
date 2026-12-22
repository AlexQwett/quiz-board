import { useEffect, useRef, useState } from 'react'
import { addBreakImage, deleteBreakImage, getBreakImage, listBreakImages } from '../db'
import { useMediaUrl } from '../media/useMediaUrl'
import type { Id, MediaFile } from '../types'

/**
 * Funny pictures for the "Перекур" splash. Shared by all games:
 * a random one is shown on each smoke break.
 */
function BreakImages() {
  // null = still loading
  const [images, setImages] = useState<MediaFile[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function reload() {
    listBreakImages().then(setImages)
  }

  useEffect(reload, [])

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    const all = Array.from(files)
    const pictures = all.filter((file) => file.type.startsWith('image/'))
    setError(pictures.length < all.length ? 'Деякі файли пропущено: це не картинки.' : null)
    try {
      for (const file of pictures) await addBreakImage(file)
    } catch (e) {
      console.error('Failed to save break image', e)
      setError('Не вдалося зберегти картинку.')
    }
    reload()
  }

  async function handleDelete(id: Id) {
    await deleteBreakImage(id)
    reload()
  }

  return (
    <section className="mt-10 max-w-xl">
      <h3 className="mb-1 font-semibold text-slate-300">Картинки для «Перекуру»</h3>
      <p className="mb-3 text-sm text-slate-400">
        Спільні для всіх ігор. На кожен перекур показується випадкова.
      </p>

      {images && images.length > 0 && (
        <ul className="mb-3 grid grid-cols-4 gap-2">
          {images.map((image) => (
            <li key={image.id} className="group relative">
              <Thumbnail id={image.id} name={image.name} />
              <button
                type="button"
                onClick={() => handleDelete(image.id)}
                title="Видалити картинку"
                className="absolute top-1 right-1 rounded-md bg-slate-900/80 px-2 text-red-400 opacity-0 group-hover:opacity-100 focus:opacity-100"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {images?.length === 0 && <p className="mb-3 text-slate-400">Ще немає картинок.</p>}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = '' // allows choosing the same files again
        }}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="rounded-md bg-slate-700 px-4 py-2 font-semibold hover:bg-slate-600"
      >
        + Додати картинки
      </button>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </section>
  )
}

function Thumbnail({ id, name }: { id: Id; name: string }) {
  const media = useMediaUrl(id, getBreakImage)
  return (
    <div className="aspect-square overflow-hidden rounded-md bg-slate-800" title={name}>
      {media.status === 'ready' && (
        <img src={media.url} alt={name} className="size-full object-cover" />
      )}
    </div>
  )
}

export default BreakImages
