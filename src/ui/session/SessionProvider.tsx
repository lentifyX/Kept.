import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AuthLink, AuthService, User } from '@/services/auth/types'
import type { LocalDatabase } from '@/services/localDatabase/types'
import { SessionContext, type Session } from './context'

type State = { ready: boolean; user: User | null; link: AuthLink; ended: boolean }

export function SessionProvider({
  auth,
  db,
  children,
}: {
  auth: AuthService
  db: LocalDatabase
  children: ReactNode
}) {
  const [state, setState] = useState<State>({ ready: false, user: null, link: null, ended: false })
  // Diubah sebelum menunggu apa pun, agar kejadian sesi yang datang bersamaan tidak membuka database dua kali.
  const current = useRef<User | null>(null)

  const apply = useCallback(
    async (next: User | null) => {
      const previous = current.current
      if (previous?.id === next?.id) {
        if (next) setState((s) => ({ ...s, user: next }))
        return
      }
      current.current = next
      if (previous) await db.close()
      if (next) await db.open(next.id)
      setState((s) => ({ ...s, user: next, ended: next === null }))
    },
    [db],
  )

  useEffect(() => {
    let active = true
    const unsubscribe = auth.onChange((user) => void apply(user))
    void auth.start().then(async ({ user, link }) => {
      if (!active) return
      await apply(user)
      setState((s) => ({ ...s, ready: true, link }))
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

  const logout = useCallback(async () => {
    const user = current.current
    if (!user) return
    current.current = null
    await db.clear(user.id)
    await auth.signOut()
    setState((s) => ({ ...s, user: null, ended: false }))
  }, [auth, db])

  const consumeLink = useCallback(() => setState((s) => (s.link ? { ...s, link: null } : s)), [])

  const session = useMemo<Session>(
    () => ({ ...state, auth, signIn, logout, consumeLink }),
    [state, auth, signIn, logout, consumeLink],
  )

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
}
