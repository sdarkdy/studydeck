import { NavLink, Outlet } from 'react-router-dom'

import { useStudyStore } from '../store/useStudyStore'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/decks', label: 'Decks' },
  { to: '/study', label: 'Study' },
  { to: '/stats', label: 'Stats' },
]

function MainLayout() {
  const username = useStudyStore((state) => state.username)
  const clearUsername = useStudyStore((state) => state.clearUsername)
  const theme = useStudyStore((state) => state.theme)
  const toggleTheme = useStudyStore((state) => state.toggleTheme)

  const isDark = theme === 'dark'

  return (
    <div
      className={`min-h-screen ${
        isDark
          ? 'dark bg-slate-950 text-slate-100'
          : 'bg-slate-100 text-slate-900'
      }`}
    >
      <header
        className={`border-b ${
          isDark ? 'border-slate-800 bg-slate-900' : 'bg-white'
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xl font-bold">StudyDeck</p>
            <p
              className={
                isDark ? 'text-sm text-slate-400' : 'text-sm text-slate-500'
              }
            >
              Flashcard learning app · {username}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <nav className="flex flex-wrap gap-2">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }: { isActive: boolean }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? isDark
                          ? 'bg-white text-slate-900'
                          : 'bg-slate-900 text-white'
                        : isDark
                          ? 'text-slate-300 hover:bg-slate-800'
                          : 'text-slate-600 hover:bg-slate-200'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <button
              onClick={toggleTheme}
              className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                isDark
                  ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isDark ? 'Light mode' : 'Dark mode'}
            </button>

            <button
              onClick={clearUsername}
              className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                isDark
                  ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Change user
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout