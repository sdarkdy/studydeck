import { useState } from 'react'

import { useStudyStore } from '../store/useStudyStore'

function UsernameSetup() {
  const setUsername = useStudyStore((state) => state.setUsername)
  const [name, setName] = useState('')

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (name.trim() === '') return

    setUsername(name.trim())
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6 text-slate-900">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow"
      >
        <h1 className="text-3xl font-bold">Welcome to StudyDeck</h1>

        <p className="mt-3 text-slate-600">
          Enter your username to start creating and studying flashcards.
        </p>

        <label className="mt-6 block text-sm font-medium text-slate-700">
          Username
        </label>

        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Example: Yousef"
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-900"
        />

        <button
          type="submit"
          className="mt-6 w-full rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700"
        >
          Continue
        </button>
      </form>
    </main>
  )
}

export default UsernameSetup