import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ROLE_HOME } from '../../config/constants'
import { Loading } from '../ui/States'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!ROLE_HOME[user.role]) return <Navigate to="/unauthorized" replace />
  return <Outlet />
}

// This guard improves the UI experience; the backend must authorize every API request.
export function RoleRoute({ role }) {
  const { user } = useAuth()
  return user.role === role ? <Outlet /> : <Navigate to="/unauthorized" replace />
}
