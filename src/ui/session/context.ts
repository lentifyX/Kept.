import { createContext, useContext } from 'react'
import type { AuthErrorCode, AuthLink, AuthService, User } from '@/services/auth/types'
import type { SyncState } from '@/services/localDatabase/types'

export type Session = {
  ready: boolean
  user: User | null
  /** Tautan email yang membuka aplikasi; dipakai sekali oleh halaman tujuannya. */
  link: AuthLink
  /** Sesi diakhiri dari luar, bukan lewat logout (FR-053). */
  ended: boolean
  /** Logout sedang berjalan; halaman tetap sampai data lokal terhapus. */
  leaving: boolean
  sync: SyncState
  auth: AuthService
  signIn(email: string, password: string): Promise<AuthErrorCode | null>
  logout(): Promise<void>
  logoutEverywhere(): Promise<AuthErrorCode | null>
  consumeLink(): void
}

export const SessionContext = createContext<Session | null>(null)

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession dipakai di luar SessionProvider')
  return session
}
