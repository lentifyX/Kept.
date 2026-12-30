import type { PowerSyncBackendConnector, PowerSyncDatabase, SyncStatus } from '@powersync/web'
import type { LocalDatabase, SyncState } from './types'

/** Satu berkas SQLite per akun, sehingga akun lain di browser yang sama tidak membukanya (FR-002 KP 16). */
function databaseFileName(userId: string): string {
  return `kept-${userId}.db`
}

const idle: SyncState = { synced: false, progress: 0 }

function toSyncState(status: SyncStatus): SyncState {
  const synced = status.hasSynced === true
  return { synced, progress: synced ? 1 : (status.downloadProgress?.downloadedFraction ?? 0) }
}

export function createPowerSyncLocalDatabase(options: {
  endpoint: string
  token: () => Promise<string | null>
}): LocalDatabase {
  let current: { userId: string; db: PowerSyncDatabase; stop: () => void } | null = null
  let state = idle
  const listeners = new Set<(state: SyncState) => void>()

  function publish(next: SyncState) {
    state = next
    for (const listener of listeners) listener(next)
  }

  const connector: PowerSyncBackendConnector = {
    async fetchCredentials() {
      const token = await options.token()
      return token ? { endpoint: options.endpoint, token } : null
    },
    // Sprint 1 belum menulis data lokal; unggah dibuat bersama fitur tulis pertama.
    async uploadData() {},
  }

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
    const stop = db.registerListener({ statusChanged: (status) => publish(toSyncState(status)) })
    current = { userId, db, stop }
    publish(toSyncState(db.currentStatus))
    // Tidak ditunggu: saat offline PowerSync terus mencoba menyambung di latar.
    db.connect(connector).catch((error: unknown) => console.error('Sinkronisasi gagal dimulai', error))
  }

  async function close() {
    const closing = current
    current = null
    closing?.stop()
    publish(idle)
    await closing?.db.close()
  }

  async function clear(userId: string) {
    await open(userId)
    await current?.db.disconnectAndClear()
    await close()
  }

  return {
    open,
    close,
    clear,
    syncState: () => state,
    onSyncState(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
