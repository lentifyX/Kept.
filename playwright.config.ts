import { execFileSync } from 'node:child_process'
import { defineConfig, devices } from '@playwright/test'

const POWERSYNC_TIRUAN = 'http://localhost:8099'

/** Alur akun (tests/e2e/akun.spec.ts) memakai Supabase lokal; tanpa Docker hanya tes lain yang berjalan. */
function supabaseLokal(): Record<string, string> | null {
  try {
    const keluaran = execFileSync(
      process.execPath,
      ['node_modules/supabase/dist/supabase.js', 'status', '-o', 'env'],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    )
    const status = Object.fromEntries(
      [...keluaran.matchAll(/^([A-Z_0-9]+)="?(.*?)"?\r?$/gm)].map((m) => [m[1], m[2]]),
    )
    if (!status.API_URL || !status.PUBLISHABLE_KEY) return null
    return {
      VITE_SUPABASE_URL: status.API_URL,
      VITE_SUPABASE_PUBLISHABLE_KEY: status.PUBLISHABLE_KEY,
      VITE_POWERSYNC_URL: POWERSYNC_TIRUAN,
    }
  } catch {
    return null
  }
}

const envAplikasi = supabaseLokal()
if (envAplikasi) process.env.KEPT_E2E_SUPABASE_LOKAL = '1'

// Browser sesuai NFR-038. Opera dan Brave diuji manual (Level 4, SRS 9.6).
// Tes berjalan pada hasil build agar service worker PWA ikut aktif.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    timezoneId: 'Asia/Jakarta',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Alur akun memakai satu akun Pemilik di Supabase lokal, jadi berjalan berurutan di satu browser.
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' }, testIgnore: /akun\.spec\.ts/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /akun\.spec\.ts/ },
    // Chrome Android, lebar 360 px (NFR-014).
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], viewport: { width: 360, height: 780 } },
      testIgnore: /akun\.spec\.ts/,
    },
  ],
  webServer: [
    {
      command: 'npm run build && npm run preview',
      url: 'http://localhost:4173',
      reuseExistingServer: true,
      timeout: 180_000,
      env: envAplikasi ?? {},
    },
    {
      command: 'node tests/e2e/powersync-tiruan.mjs',
      url: POWERSYNC_TIRUAN,
      reuseExistingServer: true,
    },
  ],
})
