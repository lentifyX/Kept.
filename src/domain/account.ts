export const NAME_MAX_CHARS = 50
export const PASSWORD_MIN_CHARS = 8
/** Supabase Auth menghitung batas atas dalam byte dan batas bawah dalam karakter (diuji di lokal, K7). */
export const PASSWORD_MAX_BYTES = 72

export type NameError = 'name_required' | 'name_too_long'
export type EmailError = 'email_invalid'
export type PasswordError = 'password_too_short' | 'password_too_long'
export type ConfirmError = 'password_mismatch'

const charCount = (text: string) => [...text].length
const byteCount = (text: string) => new TextEncoder().encode(text).length

export function validateName(name: string): NameError | null {
  const trimmed = name.trim()
  if (trimmed === '') return 'name_required'
  return charCount(trimmed) > NAME_MAX_CHARS ? 'name_too_long' : null
}

export function validateEmail(email: string): EmailError | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : 'email_invalid'
}

export function validatePassword(password: string): PasswordError | null {
  if (charCount(password) < PASSWORD_MIN_CHARS) return 'password_too_short'
  return byteCount(password) > PASSWORD_MAX_BYTES ? 'password_too_long' : null
}

export function validateNewPassword(password: string, confirm: string): PasswordError | ConfirmError | null {
  return validatePassword(password) ?? (password === confirm ? null : 'password_mismatch')
}

export type SignUpForm = { name: string; email: string; password: string; confirm: string }
export type SignUpErrors = {
  name?: NameError
  email?: EmailError
  password?: PasswordError
  confirm?: ConfirmError
}

export function validateSignUp(
  form: SignUpForm,
):
  | { ok: true; value: { name: string; email: string; password: string } }
  | { ok: false; errors: SignUpErrors } {
  const errors: SignUpErrors = {}
  const name = validateName(form.name)
  const email = validateEmail(form.email)
  const password = validatePassword(form.password)
  if (name) errors.name = name
  if (email) errors.email = email
  if (password) errors.password = password
  if (form.password !== form.confirm) errors.confirm = 'password_mismatch'
  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return { ok: true, value: { name: form.name.trim(), email: form.email.trim(), password: form.password } }
}
