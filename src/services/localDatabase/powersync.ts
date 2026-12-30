import type { PowerSyncDatabase } from '@powersync/web'
import type { LocalDatabase } from './types'

/** Satu berkas SQLite per akun, sehingga akun lain di browser yang sama tidak membukanya (FR-002 KP 16). */
function databaseFileName(userId: string): string {
  return `kept-${userId}.db`
}

export function createPowerSyncLocalDatabase(): LocalDatabase {
  let current: { userId: string; db: PowerSyncDatabase } | null = null

  async function open(userId: string) {
    if (current?.userId === userId) return
    await close()
    // Dimuat saat dibutuhkan agar halaman depan tidak mengunduh SQLite.
    const [{ PowerSyncDatabase }, { schema }] = await Promise.all([
      import('@powersync/web'),
      import('@/data/schema'),
    ])
    const db = new PowerSyncDatabase({ schema, database: { dbFilename: databaseFileName(userId) } })
    await db.init()
    current = { userId, db }
  }

  async function close() {
    const closing = current
    current = null
    await closing?.db.close()
  }

  async function clear(userId: string) {
    await open(userId)
    await current?.db.disconnectAndClear()
    await close()
  }

  return { open, close, clear }
}
