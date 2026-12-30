import { useState, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import type { AuthService } from '@/services/auth/types'
import type { LocalDatabase } from '@/services/localDatabase/types'
import { SessionProvider } from './session/SessionProvider'
import { routes } from './routes'

type Services = { auth: AuthService; db: LocalDatabase }

export function AppProviders({ auth, db, children }: Services & { children: ReactNode }) {
  return (
    <SessionProvider auth={auth} db={db}>
      {children}
    </SessionProvider>
  )
}

export function App({ auth, db }: Services) {
  const [router] = useState(() => createBrowserRouter(routes))
  return (
    <AppProviders auth={auth} db={db}>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
