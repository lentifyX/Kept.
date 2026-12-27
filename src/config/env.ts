export type AppEnv = {
  supabaseUrl: string
  supabasePublishableKey: string
  powersyncUrl: string
}

type RawEnv = Partial<Record<keyof ImportMetaEnv, string | undefined>>

/**
 * Membaca konfigurasi layanan. Mengembalikan null bila belum diisi
 * (akun layanan belum dibuat), dan menolak kunci rahasia (NFR-047).
 */
export function readEnv(raw: RawEnv = import.meta.env): AppEnv | null {
  const supabaseUrl = raw.VITE_SUPABASE_URL?.trim()
  const supabasePublishableKey = raw.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  const powersyncUrl = raw.VITE_POWERSYNC_URL?.trim()

  if (supabasePublishableKey && isSecretKey(supabasePublishableKey)) {
    throw new Error(
      'Kunci rahasia Supabase (service_role/secret) tidak boleh dipakai di aplikasi. Pakai kunci publik.',
    )
  }
  if (!supabaseUrl || !supabasePublishableKey || !powersyncUrl) return null
  return { supabaseUrl, supabasePublishableKey, powersyncUrl }
}

export function isSecretKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true
  const payload = key.split('.')[1]
  if (!payload) return false
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { role?: unknown }
    return json.role === 'service_role'
  } catch {
    return false
  }
}
