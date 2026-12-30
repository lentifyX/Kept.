import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AuthLink, AuthService, User } from '@/services/auth/types'
import type { LocalDatabase, SyncState } from '@/services/localDatabase/types'
import { SessionContext, type Session } from './context'

type State = {
  ready: boolean
  user: User | null
  link: AuthLink
  ended: boolean
  leaving: boolean
  sync: SyncState
}

// Akun yang terakhir membuka aplikasi di browser ini, agar sesi yang berakhir saat aplikasi tertutup
// tetap ditandai setelah dimuat ulang (G3). Dihapus saat logout.
const LAST_USER = 'kept-last-user'

export function SessionProvider({
  auth,
  db,
  children,
}: {
  auth: AuthService
  db: LocalDatabase
  children: ReactNode
}) {
  const [state, setState] = useState<State>(() => ({
    ready: false,
    user: null,
    link: null,
    ended: false,
    leaving: false,
    sync: db.syncState(),
  }))
  // Diubah sebelum menunggu apa pun, agar kejadian sesi yang datang bersamaan tidak membuka database dua kali.
  const current = useRef<User | null>(null)

  const apply = useCallback(
    async (next: User | null) => {
      const previous = current.current
      if (previous?.id === next?.id) {
        // Supabase mengirim kejadian untuk akun yang sama saat database masih dibuka; akun baru tampil setelahnya.
        if (next) setState((s) => (s.user?.id === next.id ? { ...s, user: next } : s))
        return
      }
      current.current = next
      if (!next) {
        setState((s) => ({ ...s, user: null, ended: true }))
        await db.close()
        return
      }
      if (previous) await db.close()
      await db.open(next.id)
      localStorage.setItem(LAST_USER, next.id)
      setState((s) => ({ ...s, user: next, ended: false, sync: db.syncState() }))
    },
    [db],
  )

  useEffect(() => db.onSyncState((sync) => setState((s) => ({ ...s, sync }))), [db])

  useEffect(() => {
    let active = true
    const unsubscribe = auth.onChange((user) => void apply(user))
    void auth.start().then(async ({ user, link }) => {
      if (!active) return
      await apply(user)
      const endedWhileClosed = user === null && localStorage.getItem(LAST_USER) !== null
      setState((s) => ({ ...s, ready: true, link, ended: s.ended || endedWhileClosed }))
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [auth, apply])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const result = await auth.signIn(email, password)
      if ('error' in result) return result.error
      await apply(result.user)
      return null
    },
    [auth, apply],
  )

  const finishLogout = useCallback(() => {
    localStorage.removeItem(LAST_USER)
    setState((s) => ({ ...s, user: null, ended: false, leaving: false }))
  }, [])

  const logout = useCallback(async () => {
    const user = current.current
    if (!user) return
    current.current = null
    setState((s) => ({ ...s, leaving: true }))
    await db.clear(user.id)
    await auth.signOut()
    finishLogout()
  }, [auth, db, finishLogout])

  // Data lokal baru dihapus setelah server mencabut semua sesi, agar kegagalan tidak menghapus apa pun (FR-053 KP 5).
  const logoutEverywhere = useCallback(async () => {
    const user = current.current
    if (!user) return null
    current.current = null
    const error = await auth.signOutEverywhere()
    if (error) {
      current.current = user
      return error
    }
    setState((s) => ({ ...s, leaving: true }))
    await db.clear(user.id)
    finishLogout()
    return null
  }, [auth, db, finishLogout])

  const consumeLink = useCallback(() => setState((s) => (s.link ? { ...s, link: null } : s)), [])

  const session = useMemo<Session>(
    () => ({ ...state, auth, signIn, logout, logoutEverywhere, consumeLink }),
    [state, auth, signIn, logout, logoutEverywhere, consumeLink],
  )

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
}
