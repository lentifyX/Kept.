import type { AuthService } from './types'

/** Dipakai bila variabel VITE_ belum diisi: halaman depan tetap tampil, tindakan akun gagal. */
export const unconfiguredAuth: AuthService = {
  start: async () => ({ user: null, link: null }),
  onChange: () => () => {},
  signUp: async () => 'unknown',
  resendVerification: async () => 'unknown',
  signIn: async () => ({ error: 'unknown' }),
  requestPasswordReset: async () => 'unknown',
  updatePassword: async () => 'unknown',
  signOut: async () => {},
  signOutEverywhere: async () => 'unknown',
  accessToken: async () => null,
}
