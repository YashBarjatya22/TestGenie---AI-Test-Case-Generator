import { Navigate, Route, Routes } from 'react-router-dom'

import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import { useAuth } from './context/AuthContext'

function App() {
  const { token } = useAuth()

  return (
    <Routes>
      <Route
        path="/"
        element={token ? <DashboardPage /> : <Navigate to="/auth" replace />}
      />
      <Route
        path="/auth"
        element={!token ? <AuthPage /> : <Navigate to="/" replace />}
      />
      <Route path="*" element={<Navigate to={token ? '/' : '/auth'} replace />} />
    </Routes>
  )
}

export default App
