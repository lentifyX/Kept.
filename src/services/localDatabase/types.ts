/** progress 0 sampai 1; synced berarti unduhan pertama di perangkat ini sudah selesai (FR-002 KP 5, 15). */
export type SyncState = { synced: boolean; progress: number }

/** Database lokal di browser, satu per akun (FR-002 KP 16). */
export interface LocalDatabase {
  /** Membuka database akun dan mulai sinkron dengan server. */
  open(userId: string): Promise<void>
  /** Sesi berakhir dari luar (FR-053, NFR-025): data tetap ada untuk login berikutnya. */
  close(): Promise<void>
  /** Logout (FR-002 KP 11). */
  clear(userId: string): Promise<void>
  syncState(): SyncState
  onSyncState(listener: (state: SyncState) => void): () => void
}
