import { useState } from 'react'
import GameEditor from '../editor/GameEditor'
import GameList from '../editor/GameList'
import type { Id } from '../types'

function EditorPage() {
  // null = show the list of games; otherwise the id of the open game
  const [openGameId, setOpenGameId] = useState<Id | null>(null)

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      {openGameId === null ? (
        <GameList onOpen={setOpenGameId} />
      ) : (
        <GameEditor gameId={openGameId} onBack={() => setOpenGameId(null)} />
      )}
    </main>
  )
}

export default EditorPage
