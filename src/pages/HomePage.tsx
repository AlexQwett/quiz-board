const links = [
  { href: '/editor', label: 'Редактор', hint: 'Створення та редагування ігор' },
  { href: '/host', label: 'Пульт ведучого', hint: 'Бачить тільки ведучий' },
  { href: '/display', label: 'Екран гри', hint: 'Транслюється гравцям' },
]

function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-blue-900">
      <h1 className="text-6xl font-bold text-yellow-400">Quiz Board</h1>
      <nav className="flex gap-4">
        {links.map((link) => (
          // Each page opens in its own window/tab.
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            className="rounded-lg bg-blue-700 px-6 py-4 text-white hover:bg-blue-600"
          >
            <div className="text-xl font-semibold">{link.label}</div>
            <div className="text-sm text-blue-200">{link.hint}</div>
          </a>
        ))}
      </nav>
    </main>
  )
}

export default HomePage
