import { createContext, useContext } from 'react'
import type { AuthErrorCode, AuthLink, AuthService, User } from '@/services/auth/types'

export type Session = {
  ready: boolean
  user: User | null
  /** Tautan email yang membuka aplikasi; dipakai sekali oleh halaman tujuannya. */
  link: AuthLink
  /** Sesi diakhiri dari luar, bukan lewat logout (FR-053). */
  ended: boolean
  auth: AuthService
  signIn(email: string, password: string): Promise<AuthErrorCode | null>
  logout(): Promise<void>
  consumeLink(): void
}

export const SessionContext = createContext<Session | null>(null)

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession dipakai di luar SessionProvider')
  return session
}
