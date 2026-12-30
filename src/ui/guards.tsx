import { Navigate, Outlet } from 'react-router'
import { FirstSync } from './pages/FirstSync'
import { useSession } from './session/context'

export function WhenReady() {
  return useSession().ready ? <Outlet /> : null
}

export function PublicOnly() {
  return useSession().user ? <Navigate to="/app" replace /> : <Outlet />
}

export function RequireUser() {
  const { user, sync, leaving } = useSession()
  if (!user) return <Navigate to="/login" replace />
  // FR-002 KP 15: login pertama di perangkat ini menunggu unduhan selesai.
  if (!sync.synced && !leaving) return <FirstSync progress={sync.progress} />
  return <Outlet />
}
