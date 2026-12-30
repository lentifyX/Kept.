export type User = { id: string; email: string; name: string }

export type AuthErrorCode =
  /** FR-001 KP 12: satu kode untuk semua alasan penolakan pendaftaran. */
  | 'rejected'
  | 'invalid_credentials'
  | 'email_not_confirmed'
  /** NFR-024: batas percobaan Supabase Auth per alamat IP. */
  | 'rate_limited'
  | 'offline'
  /** Sesi atur ulang kata sandi tidak ada atau sudah kedaluwarsa. */
  | 'link_invalid'
  | 'same_password'
  | 'invalid_password'
  | 'unknown'

/** Jenis tautan email yang membuka aplikasi. */
export type AuthLink = 'recovery' | 'invalid' | null

export type SignUpInput = { name: string; email: string; password: string }

export type SignInResult = { user: User } | { error: AuthErrorCode }

export interface AuthService {
  start(): Promise<{ user: User | null; link: AuthLink }>
  onChange(listener: (user: User | null) => void): () => void
  signUp(input: SignUpInput): Promise<AuthErrorCode | null>
  resendVerification(email: string): Promise<AuthErrorCode | null>
  signIn(email: string, password: string): Promise<SignInResult>
  requestPasswordReset(email: string): Promise<AuthErrorCode | null>
  updatePassword(password: string): Promise<AuthErrorCode | null>
  /** Hanya perangkat ini (FR-002). */
  signOut(): Promise<void>
  /** FR-053: mencabut semua sesi akun; butuh internet. */
  signOutEverywhere(): Promise<AuthErrorCode | null>
  /** Token sesi untuk PowerSync; null bila tidak ada sesi. */
  accessToken(): Promise<string | null>
}
