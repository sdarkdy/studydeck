import type { NavLinkRenderProps } from 'react-router-dom'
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
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xl font-bold">StudyDeck</p>
            <p className="text-sm text-slate-500">
              Flashcard learning app · {username}
            </p>
          </div>

          <nav className="flex gap-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }: NavLinkRenderProps) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-200'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <button
              onClick={clearUsername}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Change user
            </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout