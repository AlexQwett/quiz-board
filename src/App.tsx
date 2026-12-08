import { useEffect, type ComponentType } from 'react'
import DisplayPage from './pages/DisplayPage'
import EditorPage from './pages/EditorPage'
import HomePage from './pages/HomePage'
import HostPage from './pages/HostPage'

// Simple routing without a library: each window is opened at its own address
// and the page is chosen once, from the URL. Navigation is a full page load.
interface Route {
  title: string
  Page: ComponentType
}

const routes: Record<string, Route> = {
  '/': { title: 'Quiz Board', Page: HomePage },
  '/editor': { title: 'Редактор — Quiz Board', Page: EditorPage },
  '/host': { title: 'Пульт ведучого — Quiz Board', Page: HostPage },
  '/display': { title: 'Екран гри — Quiz Board', Page: DisplayPage },
}

/** "/editor/" -> "/editor", "" -> "/" */
function normalizePath(path: string): string {
  return path.replace(/\/+$/, '') || '/'
}

function App() {
  // Explicit type: an unknown path gives undefined.
  const route: Route | undefined = routes[normalizePath(window.location.pathname)]

  // The tab title helps pick the right window when sharing screen in Discord.
  useEffect(() => {
    document.title = route?.title ?? 'Сторінку не знайдено — Quiz Board'
  }, [route])

  if (!route) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-900 text-white">
        <h1 className="text-3xl font-bold">Сторінку не знайдено</h1>
        <a href="/" className="text-yellow-400 underline">
          На головну
        </a>
      </main>
    )
  }

  return <route.Page />
}

export default App
