import {
  isAuthRetryableFetchError,
  isAuthSessionMissingError,
  type AuthError,
  type Session,
  type SupabaseClient,
} from '@supabase/supabase-js'
import type { AuthErrorCode, AuthLink, AuthService, User } from './types'

/** Dibaca sebelum klien Supabase dibuat, karena klien menghapus token dari alamat. */
export function parseAuthRedirect(url: string): AuthLink {
  const { search, hash } = new URL(url)
  const params = new URLSearchParams(search)
  new URLSearchParams(hash.replace(/^#/, '')).forEach((value, key) => params.set(key, value))
  if (params.has('error') || params.has('error_code')) return 'invalid'
  return params.get('type') === 'recovery' && params.has('access_token') ? 'recovery' : null
}

function toUser(session: Session | null): User | null {
  if (!session) return null
  const { id, email, user_metadata } = session.user
  return { id, email: email ?? '', name: typeof user_metadata.nama === 'string' ? user_metadata.nama : '' }
}

export function createSupabaseAuthService(
  client: SupabaseClient,
  { redirectBase, link = null }: { redirectBase: string; link?: AuthLink },
): AuthService {
  const loginUrl = `${redirectBase}/login`

  return {
    async start() {
      const { data } = await client.auth.getSession()
      return { user: toUser(data.session), link }
    },

    onChange(listener) {
      const { data } = client.auth.onAuthStateChange((_event, session) => listener(toUser(session)))
      return () => data.subscription.unsubscribe()
    },

    async signUp({ name, email, password }) {
      const { error } = await client.auth.signUp({
        email,
        password,
        options: { data: { nama: name }, emailRedirectTo: loginUrl },
      })
      if (!error) return null
      return isAuthRetryableFetchError(error) ? 'offline' : 'rejected'
    },

    async resendVerification(email) {
      const { error } = await client.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: loginUrl },
      })
      if (!error) return null
      if (isAuthRetryableFetchError(error)) return 'offline'
      return error.status === 429 ? 'rate_limited' : 'unknown'
    },

    async signIn(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password })
      if (error) return { error: signInError(error) }
      const user = toUser(data.session)
      return user ? { user } : { error: 'unknown' }
    },

    async requestPasswordReset(email) {
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${redirectBase}/reset-password`,
      })
      // FR-003 KP 4: selain offline, jawaban sama agar keberadaan email tidak terbaca.
      return error && isAuthRetryableFetchError(error) ? 'offline' : null
    },

    async updatePassword(password) {
      const { error } = await client.auth.updateUser({ password })
      return error ? updatePasswordError(error) : null
    },

    async signOut() {
      await client.auth.signOut({ scope: 'local' })
    },

    async signOutEverywhere() {
      const { error } = await client.auth.signOut({ scope: 'global' })
      if (!error) return null
      if (isAuthRetryableFetchError(error)) return 'offline'
      return error.status === 429 ? 'rate_limited' : 'unknown'
    },

    async accessToken() {
      const { data } = await client.auth.getSession()
      return data.session?.access_token ?? null
    },
  }
}

function signInError(error: AuthError): AuthErrorCode {
  if (isAuthRetryableFetchError(error)) return 'offline'
  if (error.status === 429) return 'rate_limited'
  if (error.code === 'invalid_credentials') return 'invalid_credentials'
  if (error.code === 'email_not_confirmed') return 'email_not_confirmed'
  return 'unknown'
}

function updatePasswordError(error: AuthError): AuthErrorCode {
  if (isAuthRetryableFetchError(error)) return 'offline'
  if (isAuthSessionMissingError(error) || error.code === 'session_not_found') return 'link_invalid'
  if (error.code === 'same_password') return 'same_password'
  if (error.code === 'weak_password' || error.code === 'validation_failed') return 'invalid_password'
  return error.status === 429 ? 'rate_limited' : 'unknown'
}
