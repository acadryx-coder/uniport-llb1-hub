import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth, setPendingRedirect } from '../lib/auth.js'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="view" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', opacity: 0.5 }}>
        <div className="empty">Loading LLB 1 Hub…</div>
      </div>
    )
  }

  if (!user) {
    const target = location.pathname + location.search
    setPendingRedirect(target)
    return <Navigate to="/login" replace state={{ from: target }} />
  }

  // If they are logged in, but NOT approved, force them to /pending
  if (!user.approved && location.pathname !== '/pending') {
    return <Navigate to="/pending" replace />
  }

  // If they are approved, but somehow on /pending, send them home
  if (user.approved && location.pathname === '/pending') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
