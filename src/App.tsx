import { RouterProvider } from 'react-router-dom'

import UsernameSetup from './components/UsernameSetup'
import { router } from './routes/AppRoutes'
import { useStudyStore } from './store/useStudyStore'

function App() {
  const username = useStudyStore((state) => state.username)

  if (!username) {
    return <UsernameSetup />
  }

  return <RouterProvider router={router} />
}

export default App