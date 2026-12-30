/** Database lokal di browser, satu per akun (FR-002 KP 16). */
export interface LocalDatabase {
  open(userId: string): Promise<void>
  /** Sesi berakhir dari luar (FR-053, NFR-025): data tetap ada untuk login berikutnya. */
  close(): Promise<void>
  /** Logout (FR-002 KP 11). */
  clear(userId: string): Promise<void>
}
