import { useMediaUrl } from '../media/useMediaUrl'
import type { Content, Id } from '../types'

/** A question or an answer on the game screen. Audio playback comes in stage 4. */
function DisplayContent({ content }: { content: Content }) {
  if (content.type === 'text') {
    return (
      <p className="text-[min(5vw,8vh)] leading-snug font-bold whitespace-pre-wrap text-white">
        {content.text}
      </p>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-[2vh]">
      {content.type === 'image' ? (
        <DisplayImage mediaId={content.mediaId} />
      ) : (
        <p className="text-[min(12vw,20vh)]">🔊</p>
      )}
      {content.text && (
        <p className="text-[min(3.5vw,5.5vh)] font-semibold whitespace-pre-wrap text-white">
          {content.text}
        </p>
      )}
    </div>
  )
}

function DisplayImage({ mediaId }: { mediaId: Id }) {
  const media = useMediaUrl(mediaId)
  if (media.status !== 'ready') return null
  return (
    <img
      src={media.url}
      alt=""
      className="min-h-0 max-w-full flex-1 rounded-lg object-contain shadow-2xl"
    />
  )
}

export default DisplayContent
