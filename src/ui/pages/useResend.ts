import { useState } from 'react'
import type { AuthErrorCode, AuthService } from '@/services/auth/types'

export type ResendResult = 'sent' | AuthErrorCode | null

export function useResend(auth: AuthService) {
  const [result, setResult] = useState<ResendResult>(null)
  const [pending, setPending] = useState(false)

  async function send(email: string) {
    setPending(true)
    setResult((await auth.resendVerification(email)) ?? 'sent')
    setPending(false)
  }

  return { result, pending, send }
}
