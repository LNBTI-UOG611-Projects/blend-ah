import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAdminAuth } from '../../context/adminAuth'

/** Shows the page only when an administrator is logged in. */
export default function ProtectedRoute() {
  const { status } = useAdminAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <p className="auth-loading">Checking your session...</p>
  }
  if (status === 'signedOut') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

