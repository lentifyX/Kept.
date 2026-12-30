import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createClient } from '@supabase/supabase-js'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import { readEnv } from './config/env'
import './i18n'
import './index.css'
import { createSupabaseAuthService, parseAuthRedirect } from './services/auth/supabase'
import { unconfiguredAuth } from './services/auth/unconfigured'
import { createPowerSyncLocalDatabase } from './services/localDatabase/powersync'
import { App } from './ui/App'

const root = document.getElementById('root')
if (!root) throw new Error('Elemen #root tidak ditemukan')

const env = readEnv()
if (!env) console.warn('Variabel VITE_ belum lengkap (lihat .env.example); tindakan akun tidak berfungsi.')
const link = parseAuthRedirect(window.location.href)
const auth = env
  ? createSupabaseAuthService(createClient(env.supabaseUrl, env.supabasePublishableKey), {
      redirectBase: window.location.origin,
      link,
    })
  : unconfiguredAuth

const db = createPowerSyncLocalDatabase({
  endpoint: env?.powersyncUrl ?? '',
  token: () => auth.accessToken(),
})

createRoot(root).render(
  <StrictMode>
    <App auth={auth} db={db} />
  </StrictMode>,
)
