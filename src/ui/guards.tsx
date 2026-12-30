import { Navigate, Outlet } from 'react-router'
import { useSession } from './session/context'

export function WhenReady() {
  return useSession().ready ? <Outlet /> : null
}

export function PublicOnly() {
  return useSession().user ? <Navigate to="/app" replace /> : <Outlet />
}

export function RequireUser() {
  return useSession().user ? <Outlet /> : <Navigate to="/login" replace />
}
