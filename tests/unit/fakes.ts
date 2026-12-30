import type { AuthLink, AuthService, User } from '@/services/auth/types'
import type { LocalDatabase } from '@/services/localDatabase/types'

export const USER_A: User = { id: 'akun-a', email: 'a@contoh.test', name: 'Pemilik Uji' }
export const USER_B: User = { id: 'akun-b', email: 'b@contoh.test', name: 'Pengguna Kedua' }

export class FakeAuth implements AuthService {
  user: User | null = null
  link: AuthLink = null
  private listeners = new Set<(user: User | null) => void>()

  signUp = vi.fn<AuthService['signUp']>(async () => null)
  resendVerification = vi.fn<AuthService['resendVerification']>(async () => null)
  signIn = vi.fn<AuthService['signIn']>(async () => ({ user: USER_A }))
  requestPasswordReset = vi.fn<AuthService['requestPasswordReset']>(async () => null)
  updatePassword = vi.fn<AuthService['updatePassword']>(async () => null)
  signOut = vi.fn<AuthService['signOut']>(async () => {
    this.user = null
  })

  async start() {
    return { user: this.user, link: this.link }
  }

  onChange(listener: (user: User | null) => void) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Perubahan sesi dari luar aplikasi, misalnya token dicabut. */
  emit(user: User | null) {
    this.user = user
    for (const listener of this.listeners) listener(user)
  }
}

export class FakeLocalDatabase implements LocalDatabase {
  current: string | null = null
  readonly stores = new Map<string, string[]>()

  open = vi.fn(async (userId: string) => {
    this.current = userId
    if (!this.stores.has(userId)) this.stores.set(userId, [])
  })
  close = vi.fn(async () => {
    this.current = null
  })
  clear = vi.fn(async (userId: string) => {
    this.stores.delete(userId)
    if (this.current === userId) this.current = null
  })

  write(row: string) {
    if (!this.current) throw new Error('Database lokal belum dibuka')
    this.stores.get(this.current)?.push(row)
  }
}

export function setOnline(online: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online)
  window.dispatchEvent(new Event(online ? 'online' : 'offline'))
}
