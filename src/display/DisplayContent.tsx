import { DEFAULT_FRAME_PROMPT } from '../framePrompt'
import { useMediaUrl } from '../media/useMediaUrl'
import type { AudioStatus } from '../sync/channel'
import type { AudioState, Content, Id } from '../types'
import AudioPlayer from './AudioPlayer'

/** Given only to the content whose audio the host currently controls. */
export interface AudioControl {
  state: AudioState
  onStatus: (status: AudioStatus, playId: number) => void
}

interface DisplayContentProps {
  content: Content
  audio?: AudioControl
}

/** A question or an answer on the game screen. */
function DisplayContent({ content, audio }: DisplayContentProps) {
  if (content.type === 'text' || content.type === 'frame') {
    return (
      <p className="text-[min(5vw,8vh)] leading-snug font-bold whitespace-pre-wrap text-white">
        {content.type === 'frame' ? content.text || DEFAULT_FRAME_PROMPT : content.text}
      </p>
    )
  }

  const playing = content.type === 'audio' && audio?.state.playing

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-[2vh]">
      {content.type === 'image' ? (
        <DisplayImage mediaId={content.mediaId} />
      ) : (
        <>
          <p className={`text-[min(12vw,20vh)] ${playing ? 'animate-pulse' : 'opacity-60'}`}>🔊</p>
          {audio && (
            <AudioPlayer mediaId={content.mediaId} audio={audio.state} onStatus={audio.onStatus} />
          )}
        </>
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
