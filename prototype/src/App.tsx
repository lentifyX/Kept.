/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag React.Fragment */
import React, { useEffect, useRef, useState } from 'react'

// ---------- language ----------
type Lang = 'en' | 'id'
let LANG: Lang = 'en'
const t = (en: string, id: string) => (LANG === 'id' ? id : en)

// Halaman depan dan login ditulis dalam bahasa Indonesia; kamus ini menerjemahkannya.
const AUTH_EN: Record<string, string> = {
 "Catat setiap pergerakan": "Record every movement",
 "Pemasukan, pengeluaran, dan transfer tersusun otomatis dalam riwayat yang mudah ditelusuri.": "Income, expenses and transfers are ordered automatically in a history that is easy to browse.",
 "5 transaksi": "5 transactions",
 "tercatat hari ini": "recorded today",
 "Jaga budget tetap sehat": "Keep your budget healthy",
 "Lihat realisasi dan status setiap pos sebelum pengeluaran melewati batas yang kamu tetapkan.": "See spending and status for each category before it passes the limit you set.",
 "77% terpakai": "77% used",
 "masih On Budget": "still On Budget",
 "Dekatkan target tabungan": "Get closer to your savings goals",
 "Pantau progres setiap tujuan dan lihat bagaimana setoran kecil membawamu semakin dekat.": "Follow each goal and see how small deposits bring you closer.",
 "75% tercapai": "75% reached",
 "target dana darurat": "emergency fund goal",
 "Email dan kata sandi wajib diisi.": "Email and password are required.",
 "Semua data wajib diisi.": "All fields are required.",
 "Kata sandi minimal 8 karakter.": "The password needs at least 8 characters.",
 "Konfirmasi kata sandi tidak sesuai.": "The password confirmation does not match.",
 "Pencatatan offline": "Offline recording",
 "Budget realtime": "Live budgets",
 "Tabungan terarah": "Goal-based savings",
 "Sinkronisasi otomatis": "Automatic sync",
 "Tanpa iklan": "No ads",
 "Privasi terjaga": "Private by design",
 "Catat tanpa repot": "Record without fuss",
 "Pemasukan, pengeluaran, dan transfer tersusun dalam satu riwayat yang jelas.": "Income, expenses and transfers in one clear history.",
 "Budget yang adaptif": "Budgets that adapt",
 "Pantau realisasi dan sisa budget dengan status warna yang mudah dipahami.": "Follow spending and what is left with colour-coded status that is easy to read.",
 "Target lebih nyata": "Goals that feel real",
 "Lacak tabungan dan lihat progresmu bergerak setiap kali dana ditambahkan.": "Track savings and watch progress move each time you add money.",
 "Apakah Kept dapat digunakan tanpa internet?": "Does Kept work without internet?",
 "Ya. Sesuai rancangan produk, fitur inti akan menyimpan data di perangkat terlebih dahulu dan melakukan sinkronisasi saat koneksi tersedia.": "Yes. By design, core features save data on your device first and sync when a connection is available.",
 "Apakah data terhubung langsung ke rekening bank?": "Is it connected to my bank account?",
 "Tidak. Kept tidak terhubung ke API bank. Metode seperti MyBCA atau Seabank hanya digunakan sebagai label sumber dana.": "No. Kept does not use bank APIs. Names such as MyBCA or Seabank are only labels for where money comes from.",
 "Apakah data di laptop dan ponsel sama?": "Is the data the same on laptop and phone?",
 "Pada implementasi produksi, keduanya memakai satu akun dan data tersinkron lewat server. Prototype ini masih menggunakan state lokal frontend.": "In the real app both use one account and sync through the server. This prototype only keeps data in the page.",
 "Apakah Kept memiliki iklan atau pelacakan?": "Does Kept have ads or tracking?",
 "Tidak. Grand design Kept tidak menggunakan iklan dan tidak mengirim data analitik pihak ketiga.": "No. Kept shows no ads and sends no analytics to third parties.",
 "Data milikmu": "Your data is yours",
 "Tanpa analytics": "No analytics",
 "Lupa kata sandi": "Forgot password",
 "Buat akun Kept": "Create your Kept account",
 "Selamat datang kembali": "Welcome back",
 "Masukkan email untuk menerima tautan reset.": "Enter your email to receive a reset link.",
 "Mulai kelola keuanganmu dengan lebih terarah.": "Start managing your money with more direction.",
 "Masuk untuk melanjutkan ke dashboard Kept.": "Log in to continue to your Kept dashboard.",
 "Sembunyikan": "Hide",
 "Tampilkan": "Show",
 "Kuat": "Strong",
 "Cukup": "Fair",
 "Lemah": "Weak",
 "Buat akun": "Create account",
 "Masuk": "Log in",
 "Sudah punya akun?": "Already have an account?",
 "Belum punya akun?": "No account yet?",
 "Daftar sekarang": "Sign up now",
 "Fitur": "Features",
 "Cara kerja": "How it works",
 "Privasi": "Privacy",
 "Keuangan pribadi, lebih jernih": "Personal finance, made clear",
 "Kelola uangmu dengan tenang dan terarah.": "Manage your money calmly and with direction.",
 "Catat transaksi, atur budget, pantau tabungan, dan pahami kebiasaan finansialmu dalam satu tempat.": "Record transactions, set budgets, follow savings and understand your money habits in one place.",
 "Mulai sekarang →": "Get started →",
 "Saya sudah punya akun": "I already have an account",
 "Berfungsi offline": "Works offline",
 "Laptop & ponsel": "Laptop & phone",
 "Tersinkron otomatis": "Syncs automatically",
 "Insight bulan ini": "This month",
 "Pengeluaran turun 8%": "Spending down 8%",
 "Saldo yang dapat dipakai": "Available balance",
 "Tunai": "Cash",
 "Pemasukan": "Income",
 "Pengeluaran": "Expense",
 "Budget Juni": "June budget",
 "+ Simulasikan Rp25.000": "+ Simulate Rp25.000",
 "Reset demo": "Reset demo",
 "Semua yang kamu butuhkan": "Everything you need",
 "Satu ruang untuk seluruh keputusan finansialmu.": "One place for all your money decisions.",
 "Kept dalam keseharianmu": "Kept in daily life",
 "Dari catatan kecil menjadi keputusan yang lebih baik.": "From small notes to better decisions.",
 "Pilih salah satu alur untuk melihat bagaimana Kept menerjemahkan data harian menjadi insight yang bisa langsung dipahami.": "Pick a flow to see how Kept turns daily records into something you can read at a glance.",
 "Juni 2026": "June 2026",
 "Nilai terkini": "Current value",
 "Diperbarui beberapa detik lalu": "Updated a few seconds ago",
 "Pertanyaan umum": "Questions",
 "Kenali Kept sebelum mulai.": "Get to know Kept first.",
 "Klik pertanyaan untuk membuka jawabannya. Prototype ini menggambarkan alur produk sebelum integrasi backend.": "Click a question to open the answer. This prototype shows the product flow before a backend exists.",
 "Dibuat untuk data pribadimu": "Built for your personal data",
 "Tanpa iklan. Tanpa pelacakan. Tetap dapat digunakan saat offline.": "No ads. No tracking. Still works offline.",
 "Kept membantu mengelola uang tanpa menjadikan kebiasaan finansialmu sebagai produk.": "Kept helps you manage money without turning your habits into a product.",
 "Buat akun prototype →": "Create a prototype account →",
 "Frontend prototype aplikasi web": "Web app frontend prototype",
 "Periksa email kamu": "Check your email",
 "Kami mengirim tautan verifikasi yang berlaku 24 jam. Akun baru dapat dipakai setelah diverifikasi.": "We sent a verification link valid for 24 hours. The account works after you verify it.",
 "Email verifikasi dikirim ulang (simulasi).": "Verification email sent again (simulation).",
 "Saya sudah verifikasi (simulasi)": "I have verified (simulation)",
 "Kirim ulang email": "Resend email",
 "Pemasukan baru": "New income",
 "Target tabungan": "Savings goal",
 "Pengeluaran tercatat": "Expense recorded",
 "Budget bulan ini": "This month's budget",
 "“Kejelasan finansial dimulai dari satu catatan kecil.”": "“Financial clarity starts with one small note.”",
 "Simpan, pahami, dan rencanakan uangmu.": "Keep, understand and plan your money.",
 "Kembali ke halaman utama": "Back to home page",
 "Jika email ini terdaftar, tautan reset sudah dikirim dan berlaku 1 jam. Prototipe: tidak ada email nyata.": "If this email is registered, a reset link valid for 1 hour has been sent. Prototype: no real email.",
 "Kirim tautan reset": "Send reset link",
 "Kembali ke login": "Back to log in",
 "Nama lengkap": "Full name",
 "Kata sandi": "Password",
 "Konfirmasi kata sandi": "Confirm password",
 "Lupa kata sandi?": "Forgot password?",
 "Prototype frontend — data akun tidak disimpan dan autentikasi tidak terhubung ke server.": "Frontend prototype: account data is not stored and sign-in is not connected to a server.",
 "Tampilkan atau sembunyikan saldo demo": "Show or hide the demo balance",
 "Minimal 8 karakter": "At least 8 characters",
 "Ulangi kata sandi": "Repeat password"
}
const tr = (value: any): any => {
  if (LANG !== 'en' || typeof value !== 'string') return value
  const core = value.trim()
  const hit = AUTH_EN[core]
  return hit === undefined ? value : value.replace(core, hit)
}
function h(type: any, props: any, ...children: any[]) {
  let next = props
  if (props && (props.placeholder || props['aria-label'])) next = { ...props, placeholder: tr(props.placeholder), 'aria-label': tr(props['aria-label']) }
  return React.createElement(type, next, ...children.map(tr))
}

// ---------- theme ----------
const THEME_CSS = `
.kept-app{--bg:#F4F1E9;--card:#ffffff;--ink:#173F32;--muted:#4a5f55;--line:#d9ddd5;--soft:#ecefe8;--brand:#173F32;--on-brand:#F4F1E9;--good:#216b43;--bad:#a33a3a;--warn:#7a5600;--info:#1f5f99;--shade:rgb(23 63 50 / .45);color-scheme:light;background:var(--bg);color:var(--ink)}
.kept-app.kept-dark{--bg:#0f1714;--card:#18231f;--ink:#e7ede9;--muted:#adbdb4;--line:#33453d;--soft:#22302a;--brand:#9fd0b6;--on-brand:#0f1714;--good:#7fd3a1;--bad:#f0a09a;--warn:#e6c36a;--info:#8fc1f0;--shade:rgb(0 0 0 / .65);color-scheme:dark}
.kept-app input,.kept-app select,.kept-app textarea{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:.75rem;padding:.65rem .75rem;font-size:.875rem;width:100%;min-width:0}
.kept-app input[type=checkbox],.kept-app input[type=radio]{width:auto}
.kept-card{background:var(--card);border:1px solid var(--line);border-radius:1rem}
.kept-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:.75rem;padding:.65rem 1rem;font-size:.875rem;font-weight:600;border:1px solid var(--line);background:var(--card);color:var(--ink)}
.kept-btn:disabled{opacity:.5;cursor:not-allowed}
.kept-btn.primary{background:var(--brand);color:var(--on-brand);border-color:var(--brand)}
.kept-btn.danger{background:var(--bad);color:var(--card);border-color:var(--bad)}
.kept-btn.small{padding:.4rem .7rem;font-size:.75rem}
.kept-muted{color:var(--muted)}
.kept-amount{white-space:nowrap;font-variant-numeric:tabular-nums}
`

type IconName = 'home' | 'list' | 'chart' | 'wallet' | 'target' | 'settings' | 'plus' | 'eye' | 'sync' | 'more' | 'panel'
function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    list: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3 6h.01M3 12h.01M3 18h.01" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    wallet: <><path d="M3 6h16a2 2 0 0 1 2 2v11H5a2 2 0 0 1-2-2z" /><path d="M3 8V5a2 2 0 0 1 2-2h13M16 13h5" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="m15 9 5-5" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.55V21h-4v-.08A1.7 1.7 0 0 0 8.94 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.57 15 1.7 1.7 0 0 0 3 14H3v-4h.08A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.88L4.2 7.06 7.03 4.2l.06.06A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3.08V3h4v.08A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9 1.7 1.7 0 0 0 20.92 10H21v4h-.08A1.7 1.7 0 0 0 19.4 15Z" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
    sync: <><path d="M20 7h-6V1M4 17h6v6" /><path d="M5.1 9A8 8 0 0 1 18 5l2 2M18.9 15A8 8 0 0 1 6 19l-2-2" /></>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
    panel: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M16 9l-3 3 3 3" /></>,
  }
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

// ---------- model ----------
type Kind = 'income' | 'expense' | 'transfer'
type Tx = { id: string; kind: Kind; date: string; time: string; item: string; pos?: string; method: string; to?: string; amount: number; admin: number; note?: string; deleted?: string }
type Pos = { id: string; name: string; kind: 'income' | 'expense'; deleted?: string }
type Method = { id: string; name: string; opening: number; archived?: boolean; deleted?: string }
type Jar = { id: string; name: string; target?: number; targetDate?: string; deleted?: string }
type MoveType = 'deposit' | 'withdraw' | 'transfer' | 'value' | 'adjust'
type Move = { id: string; type: MoveType; date: string; time: string; jar?: string; toJar?: string; method?: string; amount: number; value?: number; deleted?: string }
type Entry = { id: string; type: 'realloc' | 'alloc' | 'cover'; month: string; from: string; to: string; amount: number; date: string; cancelled?: string }
type Data = { name: string; pos: Pos[]; methods: Method[]; tx: Tx[]; jars: Jar[]; moves: Move[]; budgets: Record<string, Record<string, number>>; entries: Entry[]; skipped: string[]; warned: string[] }
type Change = (fn: (draft: Data) => void, message?: string) => void

// Waktu contoh pada prototype.
const TODAY = '2026-06-24'
const NOW = '12:45'
const MONTH = TODAY.slice(0, 7)
const PREV_MONTH = '2026-05'
let serial = 1000
const uid = () => `n${++serial}`

const seed = (name: string): Data => {
  const pos: Pos[] = [
    ['food', 'Food & Drinks', 'Makanan & Minuman', 'expense'], ['daily', 'Daily Needs', 'Kebutuhan Harian', 'expense'], ['transport', 'Transport', 'Transportasi', 'expense'],
    ['housing', 'Housing', 'Tempat Tinggal', 'expense'], ['fun', 'Entertainment & Hobbies', 'Hiburan & Hobi', 'expense'], ['bills', 'Phone & Internet', 'Pulsa & Internet', 'expense'],
    ['salary', 'Salary', 'Gaji', 'income'], ['bonus', 'Bonus & Gifts', 'Bonus/Hadiah', 'income'], ['side', 'Side Income', 'Penghasilan Sampingan', 'income'],
  ].map(([id, en, indo, kind]) => ({ id, name: LANG === 'id' ? indo : en, kind: kind as Pos['kind'] }))
  let n = 0
  const tx = (date: string, time: string, kind: Kind, item: string, posId: string | undefined, method: string, amount: number, to?: string): Tx =>
    ({ id: `t${++n}`, date, time, kind, item, pos: posId, method, to, amount, admin: 0 })
  const list: Tx[] = [
    tx(TODAY, '12:34', 'expense', 'Makan siang', 'food', 'bca', 48500),
    tx(TODAY, '09:15', 'income', 'Gaji bulan Juni', 'salary', 'sea', 7500000),
    tx(TODAY, '08:02', 'expense', 'Naik ojek', 'transport', 'gopay', 22000),
    tx(TODAY, '07:44', 'transfer', 'Isi e-wallet', undefined, 'bca', 200000, 'gopay'),
    tx(TODAY, '07:12', 'expense', 'Kopi pagi', 'food', 'cash', 18000),
    tx('2026-06-27', '09:00', 'expense', 'Paket internet', 'bills', 'sea', 150000),
    tx('2026-06-14', '19:20', 'expense', 'Makan bersama', 'food', 'bca', 550000),
    tx('2026-06-12', '20:05', 'expense', 'Nonton dan hobi', 'fun', 'gopay', 510000),
    tx('2026-06-08', '17:30', 'expense', 'Bensin dan tol', 'transport', 'bca', 518000),
    tx('2026-06-05', '10:00', 'expense', 'Sabun dan galon', 'daily', 'sea', 210000),
    tx('2026-06-03', '16:45', 'expense', 'Belanja dapur', 'food', 'sea', 623500),
    tx('2026-06-01', '08:00', 'expense', 'Sewa kamar', 'housing', 'bca', 660000),
    tx('2026-05-25', '09:00', 'income', 'Gaji bulan Mei', 'salary', 'sea', 7500000),
    tx('2026-05-12', '12:30', 'expense', 'Belanja bulanan', 'food', 'bca', 1350000),
    tx('2026-05-02', '08:00', 'expense', 'Sewa kamar', 'housing', 'bca', 660000),
    tx('2026-04-25', '09:00', 'income', 'Gaji bulan April', 'salary', 'sea', 7500000),
    tx('2026-04-10', '18:10', 'expense', 'Servis motor', 'transport', 'cash', 425000),
    tx('2025-11-20', '09:00', 'income', 'Bonus proyek', 'bonus', 'sea', 2000000),
    tx('2025-08-07', '13:00', 'expense', 'Liburan singkat', 'fun', 'bca', 1200000),
  ]
  const moves: Move[] = [
    { id: 'm1', type: 'value', date: '2026-01-02', time: '08:00', jar: 'emergency', amount: 0, value: 6150000 },
    { id: 'm2', type: 'value', date: '2026-01-02', time: '08:00', jar: 'japan', amount: 0, value: 2750000 },
    { id: 'm3', type: 'value', date: '2026-01-02', time: '08:00', jar: 'invest', amount: 0, value: 2000000 },
    { id: 'm4', type: 'deposit', date: '2026-05-26', time: '10:00', jar: 'japan', method: 'sea', amount: 500000 },
    { id: 'm5', type: 'deposit', date: '2026-06-10', time: '10:00', jar: 'emergency', method: 'sea', amount: 1000000 },
    { id: 'm6', type: 'withdraw', date: '2026-06-18', time: '15:00', jar: 'emergency', method: 'bca', amount: 150000 },
    { id: 'm7', type: 'deposit', date: TODAY, time: '10:00', jar: 'emergency', method: 'bca', amount: 500000 },
  ]
  const methods: Method[] = [{ id: 'bca', name: 'MyBCA', opening: 0 }, { id: 'sea', name: 'Seabank', opening: 0 }, { id: 'gopay', name: 'GoPay', opening: 0 }, { id: 'cash', name: LANG === 'id' ? 'Tunai' : 'Cash', opening: 0 }]
  const data: Data = {
    name, pos, methods, tx: list, moves,
    jars: [
      { id: 'emergency', name: LANG === 'id' ? 'Dana darurat' : 'Emergency fund', target: 10000000 },
      { id: 'japan', name: LANG === 'id' ? 'Liburan Jepang' : 'Japan trip', target: 8000000, targetDate: '2027-03-01' },
      { id: 'invest', name: LANG === 'id' ? 'Investasi' : 'Investment' },
    ],
    budgets: {
      '2026-04': { transport: 600000 },
      '2026-05': { food: 1200000, housing: 800000, transport: 600000 },
      '2026-06': { food: 1500000, transport: 1000000, housing: 800000, fun: 500000, bills: 300000 },
    },
    entries: [], skipped: [], warned: [],
  }
  // Saldo awal diatur agar saldo contoh sama dengan prototipe asli.
  const balances: Record<string, number> = { bca: 4120000, sea: 3820000, gopay: 205500, cash: 100000 }
  data.methods = methods.map(method => ({ ...method, opening: balances[method.id] - methodBalance(data, method.id) }))
  // Ambang yang sudah terlewati pada data contoh dianggap sudah diperingatkan.
  warnings(data)
  return data
}

// ---------- dates and money ----------
const money = (value: number) => `${value < 0 ? '-\u2060' : ''}Rp\u00a0${new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(value))}`
const signed = (value: number) => `${value < 0 ? '' : '+'}${money(value)}`
const parseMoney = (value = '') => Math.round((Number(value.replace(/[^0-9,-]/g, '').replace(',', '.')) || 0) * 100) / 100
const pct = (value: number) => `${value.toLocaleString(LANG === 'id' ? 'id-ID' : 'en-US', { maximumFractionDigits: 1 })}%`
const toISO = (date: Date) => date.toISOString().slice(0, 10)
const dateAt = (iso: string) => new Date(`${iso}T00:00:00Z`)
const addDays = (iso: string, days: number) => { const d = dateAt(iso); d.setUTCDate(d.getUTCDate() + days); return toISO(d) }
const dayCount = (start: string, end: string) => Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1
const fmtDate = (iso: string) => new Intl.DateTimeFormat(LANG === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(dateAt(iso))
const fmtMonth = (month: string) => new Intl.DateTimeFormat(LANG === 'id' ? 'id-ID' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dateAt(`${month}-01`))
const fmtTime = (time: string) => time.replace(':', LANG === 'id' ? '.' : ':')
const daysInMonth = (month: string) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate()
const monthsBefore = (iso: string, months: number) => {
  const [year, month, day] = iso.split('-').map(Number)
  const last = new Date(Date.UTC(year, month - months, 0)).getUTCDate()
  return toISO(new Date(Date.UTC(year, month - 1 - months, Math.min(day, last))))
}
type PeriodKey = 'd1' | 'd7' | 'm1' | 'm3' | 'm6' | 'y1' | 'y5' | 'custom'
type Period = { key: PeriodKey; from: string; to: string }
const PERIODS = (): [PeriodKey, string][] => [['d1', t('1 day', '1 hari')], ['d7', t('7 days', '7 hari')], ['m1', t('1 month', '1 bulan')], ['m3', t('3 months', '3 bulan')], ['m6', t('6 months', '6 bulan')], ['y1', t('1 year', '1 tahun')], ['y5', t('5 years', '5 tahun')], ['custom', t('Custom range', 'Rentang bebas')]]
const rangeOf = (period: Period) => {
  if (period.key === 'custom') return period.from <= period.to ? { start: period.from, end: period.to } : { start: period.to, end: period.from }
  if (period.key === 'd1') return { start: TODAY, end: TODAY }
  if (period.key === 'd7') return { start: addDays(TODAY, -6), end: TODAY }
  const months = { m1: 1, m3: 3, m6: 6, y1: 12, y5: 60 }[period.key]
  return { start: addDays(monthsBefore(TODAY, months), 1), end: TODAY }
}

// ---------- calculations ----------
const isScheduled = (item: { date: string; time: string }) => item.date > TODAY || (item.date === TODAY && item.time > NOW)
const counted = (data: Data) => data.tx.filter(item => !item.deleted && !isScheduled(item))
const liveMoves = (data: Data) => data.moves.filter(move => !move.deleted).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
const effectOn = (item: Tx, method: string) => {
  if (item.kind === 'income') return item.method === method ? item.amount - item.admin : 0
  if (item.kind === 'expense') return item.method === method ? -(item.amount + item.admin) : 0
  return (item.method === method ? -(item.amount + item.admin) : 0) + (item.to === method ? item.amount : 0)
}
function methodBalance(data: Data, id: string, moves = liveMoves(data)) {
  const fromTx = counted(data).reduce((total, item) => total + effectOn(item, id), 0)
  const fromMoves = moves.filter(move => move.method === id).reduce((total, move) => total + (move.type === 'deposit' ? -move.amount : move.amount), 0)
  return (data.methods.find(method => method.id === id)?.opening ?? 0) + fromTx + fromMoves
}
const totalBalance = (data: Data) => data.methods.filter(method => !method.deleted).reduce((total, method) => total + methodBalance(data, method.id), 0)

// Nilai jenis tabungan dihitung berurutan; selisih nilai = nilai baru - nilai tepat sebelumnya.
function jarState(data: Data, id: string, until = '9999-12-31') {
  let value = 0, negative = false
  const diffs: Record<string, number> = {}
  liveMoves(data).filter(move => move.date <= until).forEach(move => {
    if (move.type === 'transfer') { if (move.jar === id) value -= move.amount; if (move.toJar === id) value += move.amount }
    else if (move.jar === id) {
      if (move.type === 'deposit') value += move.amount
      if (move.type === 'withdraw') value -= move.amount
      if (move.type === 'value') { diffs[move.id] = (move.value ?? 0) - value; value = move.value ?? 0 }
    }
    if (value < -0.004) negative = true
  })
  return { value, diffs, negative }
}
const jarsValid = (data: Data) => data.jars.every(jar => !jarState(data, jar.id).negative)
const totalSavings = (data: Data) => data.jars.filter(jar => !jar.deleted).reduce((total, jar) => total + jarState(data, jar.id).value, 0)

const realization = (data: Data, month: string, posId: string) => counted(data).filter(item => item.date.startsWith(month) && item.pos === posId && item.kind !== 'income')
  .reduce((total, item) => total + (item.kind === 'transfer' ? item.admin : item.amount + item.admin), 0)
const baseBudgets = (data: Data, month: string): Record<string, number> => data.budgets[month] ?? (month > MONTH ? data.budgets[MONTH] ?? {} : {})
const activeEntries = (data: Data, month: string) => data.entries.filter(entry => !entry.cancelled && entry.month === month)
const effective = (data: Data, month: string, posId: string) => (baseBudgets(data, month)[posId] ?? 0)
  + activeEntries(data, month).reduce((total, entry) => total + (entry.to === posId ? entry.amount : 0) - (entry.type === 'realloc' && entry.from === posId ? entry.amount : 0), 0)
const budgetedPos = (data: Data, month: string) => data.pos.filter(pos => pos.kind === 'expense' && !pos.deleted && (baseBudgets(data, month)[pos.id] !== undefined || effective(data, month, pos.id) > 0))
const budgetTotal = (data: Data, month: string) => budgetedPos(data, month).reduce((total, pos) => total + effective(data, month, pos.id), 0)
// Realisasi total mencakup pos tanpa budget (keputusan T9).
const spentTotal = (data: Data, month: string) => counted(data).filter(item => item.date.startsWith(month) && item.kind !== 'income')
  .reduce((total, item) => total + (item.kind === 'transfer' ? item.admin : item.amount + item.admin), 0)
const surplusBalance = (data: Data) => {
  const left = Object.keys(data.budgets).filter(month => month < MONTH).reduce((total, month) => total + budgetedPos(data, month)
    .reduce((sum, pos) => sum + Math.max(0, effective(data, month, pos.id) - realization(data, month, pos.id)), 0), 0)
  const used = data.entries.filter(entry => !entry.cancelled && entry.from === 'surplus').reduce((total, entry) => total + entry.amount, 0)
  return left - used
}
const pendingDeficits = (data: Data) => budgetedPos(data, PREV_MONTH)
  .map(pos => ({ pos, deficit: realization(data, PREV_MONTH, pos.id) - effective(data, PREV_MONTH, pos.id) }))
  .filter(item => item.deficit > 0.004 && !data.skipped.includes(`${PREV_MONTH}:${item.pos.id}`) && !data.entries.some(entry => !entry.cancelled && entry.type === 'cover' && entry.month === PREV_MONTH && entry.to === item.pos.id))
const statusOf = (spent: number, budget: number) => {
  if (budget <= 0) return { percent: null as number | null, label: spent > 0 ? 'Off Budget' : t('Used up', 'Habis'), color: spent > 0 ? 'var(--bad)' : 'var(--warn)' }
  const percent = spent / budget * 100
  const label = percent > 100 ? 'Off Budget' : percent === 100 ? t('Used up', 'Habis') : percent >= 80 ? t('Almost out', 'Hampir Habis') : 'On Budget'
  const hue = Math.max(0, 130 - Math.min(100, percent) * 1.3)
  return { percent, label, color: percent >= 100 ? 'var(--bad)' : `hsl(${hue} 60% 38%)` }
}
// Warna status untuk teks: digeser ke warna tulisan agar kontrasnya cukup.
const readable = (color: string) => `color-mix(in srgb, ${color} 55%, var(--ink))`
const proratedBudget = (data: Data, posId: string, start: string, end: string) => {
  let total = 0
  for (let day = start; day <= end; day = addDays(day, 1)) total += effective(data, day.slice(0, 7), posId) / daysInMonth(day.slice(0, 7))
  return Math.round(total * 100) / 100
}

function summarize(data: Data, start: string, end: string) {
  const list = counted(data).filter(item => item.date >= start && item.date <= end)
  let income = 0, expense = 0, admin = 0, biggest: Tx | null = null, biggestAmount = 0
  const byPos: Record<string, number> = {}, byMethod: Record<string, number> = {}, incomeByPos: Record<string, number> = {}
  const add = (map: Record<string, number>, key: string, value: number) => { map[key] = (map[key] ?? 0) + value }
  list.forEach(item => {
    admin += item.admin
    if (item.kind === 'income') { income += item.amount - item.admin; add(incomeByPos, item.pos!, item.amount - item.admin) }
    if (item.kind === 'expense') {
      expense += item.amount + item.admin; add(byPos, item.pos!, item.amount + item.admin); add(byMethod, item.method, item.amount + item.admin)
      if (item.amount + item.admin > biggestAmount) { biggest = item; biggestAmount = item.amount + item.admin }
    }
    if (item.kind === 'transfer' && item.admin > 0) { expense += item.admin; add(byMethod, item.method, item.admin); if (item.pos) add(byPos, item.pos, item.admin) }
  })
  const saved = liveMoves(data).filter(move => move.date >= start && move.date <= end).reduce((total, move) => total + (move.type === 'deposit' ? move.amount : move.type === 'withdraw' ? -move.amount : 0), 0)
  return {
    count: list.length, income, expense, admin, byPos, byMethod, incomeByPos, biggest: biggest as Tx | null, biggestAmount,
    topPos: Object.entries(byPos).sort((a, b) => b[1] - a[1])[0],
    dailyAverage: expense / Math.max(1, dayCount(start, end)),
    ratio: income > 0 ? saved / income * 100 : null,
  }
}
// Peringatan budget sekali per pos per bulan per ambang (FR-032). Mengubah data.warned, mengembalikan teks baru.
function warnings(data: Data) {
  const found: string[] = []
  const check = (key: string, label: string, spent: number, limit: number) => {
    const ratio = limit > 0 ? spent / limit : 0
    let message = ''
    ;([['80', ratio >= 0.8, t(`${label} has used 80% of its budget.`, `Pemakaian ${label} sudah mencapai 80%.`)], ['100', ratio > 1, t(`${label} is over budget.`, `${label} melewati budget.`)]] as const).forEach(([level, hit, text]) => {
      const id = `${MONTH}:${key}:${level}`
      if (hit && !data.warned.includes(id)) { data.warned.push(id); message = text }
      if (!hit) data.warned = data.warned.filter(item => item !== id)
    })
    if (message) found.push(message)
  }
  budgetedPos(data, MONTH).forEach(pos => check(pos.id, pos.name, realization(data, MONTH, pos.id), effective(data, MONTH, pos.id)))
  check('total', t('Total budget', 'Budget total'), spentTotal(data, MONTH), budgetTotal(data, MONTH))
  return found
}
const posName = (data: Data, id?: string) => data.pos.find(pos => pos.id === id)?.name ?? '—'
const methodName = (data: Data, id?: string) => data.methods.find(method => method.id === id)?.name ?? '—'
const jarName = (data: Data, id?: string) => { const jar = data.jars.find(item => item.id === id); return jar ? jar.name + (jar.deleted ? ` (${t('deleted', 'dihapus')})` : '') : '—' }
const nameTaken = (list: { id: string; name: string; deleted?: string; archived?: boolean }[], name: string, self = '') =>
  list.some(item => item.id !== self && !item.deleted && !item.archived && item.name.trim().toLowerCase() === name.trim().toLowerCase())

// ---------- shared UI ----------
const PALETTE = ['#2f6b53', '#c98d2b', '#4a7fb0', '#a8574a', '#7d6aa8', '#5f9c87', '#8a7a3c', '#b0668c', '#667b72']

function Modal({ title, note, onClose, onSubmit, submit, danger, children, extra }: { title: string; note?: string; onClose: () => void; onSubmit?: () => void; submit?: string; danger?: boolean; children?: React.ReactNode; extra?: React.ReactNode }) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center p-0 md:items-center md:p-6" style={{ background: 'var(--shade)' }} onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <form role="dialog" aria-label={title} onSubmit={event => { event.preventDefault(); onSubmit?.() }} className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl md:max-w-lg md:rounded-3xl" style={{ background: 'var(--bg)' }}>
      <div className="flex items-start justify-between gap-4 border-b p-5" style={{ borderColor: 'var(--line)' }}>
        <div><h2 className="text-lg font-bold">{title}</h2>{note && <p className="kept-muted mt-1 text-xs">{note}</p>}</div>
        <button type="button" onClick={onClose} aria-label={t('Close', 'Tutup')} className="kept-btn small">×</button>
      </div>
      <div className="space-y-4 overflow-y-auto p-5">{children}</div>
      <div className="flex gap-3 border-t p-4" style={{ borderColor: 'var(--line)' }}>
        <button type="button" onClick={onClose} className="kept-btn flex-1">{submit ? t('Cancel', 'Batal') : t('Close', 'Tutup')}</button>
        {extra}
        {submit && <button type="submit" className={`kept-btn flex-1 ${danger ? 'danger' : 'primary'}`}>{submit}</button>}
      </div>
    </form>
  </div>
}

const Field = ({ label, children }: { label: string; children?: React.ReactNode }) => <label className="block text-xs font-semibold"><span className="mb-1.5 block">{label}</span>{children}</label>
const ErrorText = ({ text }: { text: string }) => text ? <p role="alert" className="text-sm font-semibold" style={{ color: 'var(--bad)' }}>{text}</p> : null
const Card = ({ title, action, children, className = '' }: { title?: string; action?: React.ReactNode; children?: React.ReactNode; className?: string }) =>
  <section className={`kept-card p-5 ${className}`}>{title && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{title}</h2>{action}</div>}{children}</section>
const Empty = ({ text }: { text: string }) => <p className="kept-muted py-6 text-center text-sm">{text}</p>
const Chips = ({ items, value, onPick }: { items: [string, string][]; value: string; onPick: (key: string) => void }) =>
  <div className="flex flex-wrap gap-2">{items.map(([key, label]) => <button type="button" key={key} onClick={() => onPick(key)} aria-pressed={value === key} className={`kept-btn small ${value === key ? 'primary' : ''}`}>{label}</button>)}</div>
const Line = ({ label, value }: { label: string; value: React.ReactNode }) =>
  <div className="flex flex-wrap justify-between gap-x-4 border-b py-2.5 text-sm last:border-0" style={{ borderColor: 'var(--line)' }}><span className="kept-muted">{label}</span><span className="text-right font-semibold">{value}</span></div>
const Bar = ({ value, color }: { value: number; color: string }) => <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: 'var(--soft)' }}><div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} /></div>

function Menu({ label, items }: { label: string; items: [string, () => void, boolean?][] }) {
  const [open, setOpen] = useState(false)
  return <div className="relative shrink-0">
    <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className="kept-btn small"><Icon name="more" className="h-4 w-4" /></button>
    {open && <><button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
      <div className="kept-card absolute right-0 top-full z-40 mt-1 w-52 p-1.5 shadow-xl">{items.map(([text, run, disabled]) => <button type="button" key={text} disabled={disabled} onClick={() => { setOpen(false); run() }} className="block w-full rounded-lg px-3 py-2.5 text-left text-sm disabled:opacity-40">{text}</button>)}</div></>}
  </div>
}

function PeriodPicker({ value, onChange }: { value: Period; onChange: (next: Period) => void }) {
  return <div className="space-y-2">
    <select aria-label={t('Period', 'Periode')} value={value.key} onChange={event => onChange({ ...value, key: event.target.value as PeriodKey })}>{PERIODS().map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
    {value.key === 'custom' && <div className="grid grid-cols-2 gap-2">
      <Field label={t('From', 'Dari')}><input type="date" value={value.from} onChange={event => event.target.value && onChange({ ...value, from: event.target.value })} /></Field>
      <Field label={t('To', 'Sampai')}><input type="date" value={value.to} onChange={event => event.target.value && onChange({ ...value, to: event.target.value })} /></Field>
    </div>}
  </div>
}

// Draf form disimpan di browser agar tidak hilang jika aplikasi tertutup mendadak (FR-044).
const DRAFT_KEY = 'kept-draft'
type Draft = { form: 'tx' | 'move'; values: Record<string, string> }
const readDraft = (): Draft | null => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') } catch { return null } }
const writeDraft = (draft: Draft | null) => { try { draft ? localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)) : localStorage.removeItem(DRAFT_KEY) } catch { /* penyimpanan tidak tersedia */ } }

function TxForm({ data, change, edit, initial, onClose }: { data: Data; change: Change; edit?: Tx; initial?: Record<string, string>; onClose: () => void }) {
  const [v, setV] = useState<Record<string, string>>(() => initial ?? (edit
    ? { id: edit.id, kind: edit.kind, date: edit.date, time: edit.time, item: edit.item, pos: edit.pos ?? '', method: edit.method, to: edit.to ?? '', amount: String(edit.amount).replace('.', ','), admin: edit.admin ? String(edit.admin).replace('.', ',') : '', note: edit.note ?? '' }
    : { id: '', kind: 'expense', date: TODAY, time: NOW, item: '', pos: '', method: '', to: '', amount: '', admin: '', note: '' }))
  const [error, setError] = useState('')
  const dirty = useRef(false)
  const set = (key: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { dirty.current = true; const value = event.target.value; setV(old => ({ ...old, [key]: value })) }
  useEffect(() => { if (dirty.current) writeDraft({ form: 'tx', values: v }) }, [v])
  const close = () => { writeDraft(null); onClose() }
  const kind = v.kind as Kind
  const posOptions = data.pos.filter(pos => !pos.deleted && pos.kind === (kind === 'income' ? 'income' : 'expense'))
  const methods = data.methods.filter(method => !method.deleted && (!method.archived || method.id === v.method || method.id === v.to))
  const submit = () => {
    const amount = parseMoney(v.amount), admin = parseMoney(v.admin)
    if (amount <= 0) return setError(t('Amount must be more than 0.', 'Nominal harus lebih dari 0.'))
    if (admin < 0 || (kind === 'income' && admin >= amount)) return setError(t('Admin fee is not valid.', 'Biaya admin tidak valid.'))
    if (kind === 'transfer' && v.method === v.to) return setError(t('Source and destination must differ.', 'Metode asal dan tujuan harus berbeda.'))
    if (kind === 'transfer' && admin > 0 && !v.pos) return setError(t('Choose a category for the admin fee.', 'Pilih pos untuk biaya admin.'))
    if (v.date > addDays(TODAY, 365)) return setError(t('At most 1 year ahead.', 'Paling jauh 1 tahun ke depan.'))
    const next: Tx = { id: edit?.id ?? v.id ?? '', kind, date: v.date, time: v.time, item: v.item.trim() || t('Transfer', 'Transfer'), pos: kind === 'transfer' ? (admin > 0 ? v.pos : undefined) : v.pos, method: v.method, to: kind === 'transfer' ? v.to : undefined, amount, admin, note: v.note }
    change(draft => {
      const index = draft.tx.findIndex(item => item.id === next.id)
      if (index >= 0) draft.tx[index] = next; else draft.tx.unshift({ ...next, id: uid() })
    }, isScheduled(next) ? t('Saved as scheduled.', 'Tersimpan sebagai terjadwal.') : t('Transaction saved.', 'Transaksi tersimpan.'))
    close()
  }
  const exists = data.tx.some(item => item.id === v.id)
  return <Modal title={exists ? t('Edit transaction', 'Ubah transaksi') : t('Add transaction', 'Tambah transaksi')} onClose={close} onSubmit={submit} submit={t('Save', 'Simpan')}>
    <Chips items={[['expense', t('Expense', 'Pengeluaran')], ['income', t('Income', 'Pemasukan')], ['transfer', 'Transfer']]} value={kind} onPick={key => { dirty.current = true; setV(old => ({ ...old, kind: key, pos: '' })) }} />
    <div className="grid grid-cols-2 gap-3">
      <Field label={t('Date', 'Tanggal')}><input name="date" type="date" required value={v.date} onChange={set('date')} /></Field>
      <Field label={t('Time (WIB)', 'Waktu (WIB)')}><input name="time" type="time" required value={v.time} onChange={set('time')} /></Field>
    </div>
    <Field label={kind === 'transfer' ? t('From method', 'Metode asal') : t('Payment method', 'Metode pembayaran')}><select name="method" required value={v.method} onChange={set('method')}><option value="">{t('Choose a method', 'Pilih metode')}</option>{methods.map(method => <option key={method.id} value={method.id}>{method.name}</option>)}</select></Field>
    {kind === 'transfer' && <Field label={t('To method', 'Metode tujuan')}><select name="to" required value={v.to} onChange={set('to')}><option value="">{t('Choose a method', 'Pilih metode')}</option>{methods.map(method => <option key={method.id} value={method.id}>{method.name}</option>)}</select></Field>}
    <div className="grid grid-cols-2 gap-3">
      <Field label={t('Amount', 'Nominal')}><input name="amount" required inputMode="decimal" placeholder="Rp 0" value={v.amount} onChange={set('amount')} /></Field>
      <Field label={t('Admin fee (optional)', 'Biaya admin (opsional)')}><input name="admin" inputMode="decimal" placeholder="0" value={v.admin} onChange={set('admin')} /></Field>
    </div>
    {(kind !== 'transfer' || parseMoney(v.admin) > 0) && <Field label={kind === 'transfer' ? t('Admin fee category', 'Pos biaya admin') : t('Category', 'Pos')}><select name="pos" required value={v.pos} onChange={set('pos')}><option value="">{t('Choose a category', 'Pilih pos')}</option>{posOptions.map(pos => <option key={pos.id} value={pos.id}>{pos.name}</option>)}</select></Field>}
    {kind !== 'transfer' && <Field label="Item"><input name="item" required maxLength={200} value={v.item} onChange={set('item')} /></Field>}
    <Field label={t('Note (optional)', 'Catatan (opsional)')}><textarea rows={2} maxLength={500} value={v.note} onChange={set('note')} /></Field>
    <ErrorText text={error} />
  </Modal>
}

// ---------- transaction rows ----------
const KIND_COLOR = { income: 'var(--good)', expense: 'var(--bad)', transfer: 'var(--muted)' }
const kindLabel = (kind: Kind) => (kind === 'income' ? t('Income', 'Pemasukan') : kind === 'expense' ? t('Expense', 'Pengeluaran') : 'Transfer')

function TxRow({ data, item, menu }: { data: Data; item: Tx; menu?: React.ReactNode }) {
  const value = item.kind === 'income' ? item.amount - item.admin : item.amount
  return <div data-tx={item.item} className="flex items-start gap-3 border-b py-3 last:border-0" style={{ borderColor: 'var(--line)' }}>
    <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: KIND_COLOR[item.kind] }} />
    <div className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-3 gap-y-1">
      <div className="min-w-0 flex-1 basis-40">
        <p className="break-words text-sm font-semibold">{item.item}</p>
        <p className="kept-muted text-xs">{fmtTime(item.time)} · {kindLabel(item.kind)}{item.kind !== 'transfer' && ` · ${posName(data, item.pos)}`} · {methodName(data, item.method)}{item.to ? ` → ${methodName(data, item.to)}` : ''}</p>
        {isScheduled(item) && <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-xs font-semibold" style={{ borderColor: 'var(--info)', color: 'var(--info)' }}>{t('Scheduled', 'Terjadwal')}</span>}
      </div>
      <div className="ml-auto text-right">
        <p className="kept-amount text-sm font-semibold" style={{ color: KIND_COLOR[item.kind] }}>{item.kind === 'income' ? '+' : item.kind === 'expense' ? '−' : ''}{money(value)}</p>
        {item.admin > 0 && <p className="kept-muted text-xs">Admin <span className="kept-amount">{money(item.admin)}</span></p>}
      </div>
    </div>
    {menu}
  </div>
}

// ---------- home (FR-018) ----------
function Home({ data, go, openTx, hidden, setHidden, coverDeficit, skipDeficit }: { data: Data; go: (page: string) => void; openTx: () => void; hidden: boolean; setHidden: (value: boolean) => void; coverDeficit: (posId: string, amount: number) => void; skipDeficit: (posId: string) => void }) {
  const show = (value: number) => (hidden ? 'Rp\u00a0••••••' : money(value))
  const today = summarize(data, TODAY, TODAY)
  const total = budgetTotal(data, MONTH), spent = spentTotal(data, MONTH), status = statusOf(spent, total)
  const recent = counted(data).slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 5)
  const methods = data.methods.filter(method => !method.deleted && !method.archived)
  const deficits = pendingDeficits(data), surplus = surplusBalance(data)
  return <div className="space-y-4">
    <p className="text-lg font-semibold">{t('Hello', 'Halo')}, {data.name}</p>
    {deficits.map(({ pos, deficit }) => {
      const covered = Math.min(deficit, Math.max(0, surplus))
      return <Card key={pos.id} title={t(`${pos.name} was over budget in ${fmtMonth(PREV_MONTH)}`, `${pos.name} minus di ${fmtMonth(PREV_MONTH)}`)}>
        <p className="kept-muted text-sm">{t('Over by', 'Minus')} <b className="kept-amount">{money(deficit)}</b>. {t('Surplus funds', 'Dana sisa')}: <span className="kept-amount">{money(surplus)}</span>.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="kept-btn primary small" disabled={covered <= 0} onClick={() => coverDeficit(pos.id, covered)}>{t('Cover with surplus', 'Tutup dengan dana sisa')} ({money(covered)})</button>
          <button className="kept-btn small" onClick={() => skipDeficit(pos.id)}>{t('Do not carry over', 'Tidak dibawa')}</button>
        </div>
      </Card>
    })}
    <section className="rounded-2xl p-5" style={{ background: 'var(--brand)', color: 'var(--on-brand)' }}>
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-sm">{t('Available balance', 'Saldo yang dapat dipakai')}</p><p data-testid="total" className="kept-amount mt-1 text-2xl font-bold md:text-4xl">{show(totalBalance(data))}</p></div>
        <button aria-label={t('Show or hide balances', 'Tampilkan atau sembunyikan saldo')} onClick={() => setHidden(!hidden)} className="rounded-lg border p-2" style={{ borderColor: 'currentColor' }}><Icon name="eye" /></button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 md:grid-cols-4" style={{ borderColor: 'color-mix(in srgb, currentColor 25%, transparent)' }}>
        {methods.map(method => <div key={method.id} data-method={method.name}><p className="truncate text-xs">{method.name}</p><p className="kept-amount text-sm font-semibold">{show(methodBalance(data, method.id))}</p></div>)}
      </div>
    </section>
    <button onClick={openTx} className="kept-btn primary w-full md:w-auto"><Icon name="plus" className="h-4 w-4" />{t('Add transaction', 'Tambah transaksi')}</button>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card title={t('Today', 'Hari ini')}><Line label={t('Income', 'Pemasukan')} value={<span className="kept-amount">{show(today.income)}</span>} /><Line label={t('Expense', 'Pengeluaran')} value={<span className="kept-amount">{show(today.expense)}</span>} /></Card>
      <Card title={`Budget ${fmtMonth(MONTH)}`}>
        <p className="kept-amount text-lg font-bold">{show(spent)}</p><p className="kept-muted text-xs">{t('of', 'dari')} <span className="kept-amount">{show(total)}</span></p>
        <Bar value={status.percent ?? 100} color={status.color} />
        <p className="mt-2 text-xs font-semibold" style={{ color: readable(status.color) }}>{status.label}{status.percent !== null && ` · ${pct(status.percent)}`}</p>
      </Card>
      <Card title={t('Total savings', 'Total tabungan')}><p className="kept-amount text-lg font-bold">{show(totalSavings(data))}</p><button className="kept-btn small mt-3" onClick={() => go('savings')}>{t('Open savings', 'Buka tabungan')}</button></Card>
      <Card title={t('Surplus funds', 'Dana sisa')}><p className="kept-amount text-lg font-bold">{show(surplus)}</p><button className="kept-btn small mt-3" onClick={() => go('budget')}>{t('Open budget', 'Buka budget')}</button></Card>
    </div>
    <Card title={t('5 latest transactions', '5 transaksi terbaru')} action={<button className="kept-btn small" onClick={() => go('transactions')}>{t('See all', 'Lihat semua')}</button>}>
      {recent.map(item => <TxRow key={item.id} data={data} item={item} />)}
      {!recent.length && <Empty text={t('No transactions yet', 'Belum ada transaksi')} />}
    </Card>
  </div>
}

// ---------- transactions and summary (FR-019 to FR-022) ----------
function Transactions({ data, change, period, setPeriod, openTx, removeTx }: { data: Data; change: Change; period: Period; setPeriod: (next: Period) => void; openTx: (tx?: Tx) => void; removeTx: (tx: Tx) => void }) {
  const [tab, setTab] = useState<'list' | 'summary'>('list')
  const [f, setF] = useState({ kind: 'all', pos: '', method: '', q: '', sort: 'new' })
  const { start, end } = rangeOf(period)
  const inPeriod = data.tx.filter(item => !item.deleted && item.date >= start && item.date <= end)
  // Transaksi terjadwal tetap terlihat di tabel walau tanggalnya setelah hari ini.
  const scheduledAhead = period.key === 'custom' ? [] : data.tx.filter(item => !item.deleted && item.date > end && isScheduled(item))
  const q = f.q.trim().toLowerCase()
  const rows = [...scheduledAhead, ...inPeriod]
    .filter(item => (f.kind === 'all' || item.kind === f.kind) && (!f.pos || item.pos === f.pos) && (!f.method || item.method === f.method || item.to === f.method))
    .filter(item => !q || [item.item, item.note, item.pos ? posName(data, item.pos) : '', methodName(data, item.method), item.to ? methodName(data, item.to) : ''].join(' ').toLowerCase().includes(q))
  const by: Record<string, (a: Tx, b: Tx) => number> = {
    new: (a, b) => (b.date + b.time).localeCompare(a.date + a.time), old: (a, b) => (a.date + a.time).localeCompare(b.date + b.time),
    high: (a, b) => b.amount - a.amount, low: (a, b) => a.amount - b.amount,
    pos: (a, b) => posName(data, a.pos).localeCompare(posName(data, b.pos)), method: (a, b) => methodName(data, a.method).localeCompare(methodName(data, b.method)),
  }
  rows.sort(by[f.sort])
  const byDate = f.sort === 'new' || f.sort === 'old'
  const dayTotal = (date: string) => rows.filter(item => item.date === date && !isScheduled(item))
    .reduce((total, item) => total + (item.kind === 'income' ? item.amount - item.admin : item.kind === 'expense' ? -(item.amount + item.admin) : -item.admin), 0)
  const menu = (item: Tx) => <Menu label={`${t('Actions for', 'Aksi untuk')} ${item.item}`} items={[[t('Edit', 'Ubah'), () => openTx(item)], [t('Delete', 'Hapus'), () => removeTx(item)]]} />
  const now = summarize(data, start, end)
  const length = dayCount(start, end)
  const before = summarize(data, addDays(start, -length), addDays(start, -1))
  const delta = (value: number, old: number) => (old === 0 ? '—' : `${value >= old ? '+' : ''}${pct((value - old) / Math.abs(old) * 100)}`)
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Chips items={[['list', t('List', 'Daftar')], ['summary', t('Summary', 'Rekap')]]} value={tab} onPick={key => setTab(key as 'list' | 'summary')} />
      <button onClick={() => openTx()} className="kept-btn primary"><Icon name="plus" className="h-4 w-4" />{t('Add new', 'Tambah baru')}</button>
    </div>
    <PeriodPicker value={period} onChange={setPeriod} />
    <p className="kept-muted text-xs">{fmtDate(start)} – {fmtDate(end)}</p>
    {tab === 'list' ? <React.Fragment>
      <Chips items={[['all', t('All', 'Semua')], ['income', t('Income', 'Pemasukan')], ['expense', t('Expense', 'Pengeluaran')], ['transfer', 'Transfer']]} value={f.kind} onPick={kind => setF({ ...f, kind })} />
      <div className="grid gap-2 md:grid-cols-4">
        <input aria-label={t('Search', 'Cari')} placeholder={t('Search item, note, category, method', 'Cari item, catatan, pos, metode')} value={f.q} onChange={event => setF({ ...f, q: event.target.value })} />
        <select aria-label={t('Category', 'Pos')} value={f.pos} onChange={event => setF({ ...f, pos: event.target.value })}><option value="">{t('All categories', 'Semua pos')}</option>{data.pos.filter(pos => !pos.deleted).map(pos => <option key={pos.id} value={pos.id}>{pos.name}</option>)}</select>
        <select aria-label={t('Method', 'Metode')} value={f.method} onChange={event => setF({ ...f, method: event.target.value })}><option value="">{t('All methods', 'Semua metode')}</option>{data.methods.filter(method => !method.deleted).map(method => <option key={method.id} value={method.id}>{method.name}</option>)}</select>
        <select aria-label={t('Sort', 'Urutkan')} value={f.sort} onChange={event => setF({ ...f, sort: event.target.value })}>
          <option value="new">{t('Newest', 'Terbaru')}</option><option value="old">{t('Oldest', 'Terlama')}</option><option value="high">{t('Largest amount', 'Nominal terbesar')}</option><option value="low">{t('Smallest amount', 'Nominal terkecil')}</option><option value="pos">{t('Category (A–Z)', 'Pos (A–Z)')}</option><option value="method">{t('Method (A–Z)', 'Metode (A–Z)')}</option>
        </select>
      </div>
      <Card>
        {byDate ? Array.from(new Set(rows.map(item => item.date))).map(date => <div key={date} className="mb-2">
          <div data-day={date} className="flex flex-wrap justify-between gap-2 rounded-lg px-3 py-2 text-xs font-bold" style={{ background: 'var(--soft)' }}><span>{fmtDate(date)}</span><span className="kept-amount">{signed(dayTotal(date))}</span></div>
          {rows.filter(item => item.date === date).map(item => <TxRow key={item.id} data={data} item={item} menu={menu(item)} />)}
        </div>) : rows.map(item => <div key={item.id}><p className="kept-muted pt-2 text-xs">{fmtDate(item.date)}</p><TxRow data={data} item={item} menu={menu(item)} /></div>)}
        {!rows.length && <Empty text={t('No transactions yet', 'Belum ada transaksi')} />}
      </Card>
    </React.Fragment> : <Card title={t('Summary', 'Rekap')}>
      {!now.count && <Empty text={t('No transactions yet', 'Belum ada transaksi')} />}
      <Line label={t('Total income', 'Total pemasukan')} value={<span className="kept-amount">{money(now.income)}</span>} />
      <Line label={t('Total expense', 'Total pengeluaran')} value={<span className="kept-amount">{money(now.expense)}</span>} />
      <Line label={t('Period balance', 'Saldo periode')} value={<span className="kept-amount">{money(now.income - now.expense)}</span>} />
      <Line label={t('Total admin fees', 'Total biaya admin')} value={<span className="kept-amount">{money(now.admin)}</span>} />
      <Line label={t('Average daily expense', 'Rata-rata pengeluaran harian')} value={<span className="kept-amount">{money(now.dailyAverage)}</span>} />
      <Line label={t('Income vs previous period', 'Pemasukan vs periode sebelumnya')} value={delta(now.income, before.income)} />
      <Line label={t('Expense vs previous period', 'Pengeluaran vs periode sebelumnya')} value={delta(now.expense, before.expense)} />
      <Line label={t('Savings ratio', 'Rasio tabungan')} value={now.ratio === null ? '—' : pct(now.ratio)} />
      <Line label={t('Top category', 'Pos terbesar')} value={now.topPos ? `${posName(data, now.topPos[0])} · ${money(now.topPos[1])}` : '—'} />
      <Line label={t('Largest expense', 'Pengeluaran terbesar')} value={now.biggest ? `${now.biggest.item} · ${money(now.biggestAmount)}` : '—'} />
      {Object.entries(now.byMethod).map(([id, value]) => <Line key={id} label={`${t('Expense via', 'Pengeluaran lewat')} ${methodName(data, id)}`} value={<span className="kept-amount">{money(value)}</span>} />)}
    </Card>}
  </div>
}

// ---------- charts (FR-023 to FR-025) ----------
type Slice = { label: string; value: number; color: string; percent: number }
const toSlices = (entries: [string, number][]): Slice[] => {
  const list = entries.filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1])
  const total = list.reduce((sum, [, value]) => sum + value, 0)
  const raw = list.map(([, value]) => value / total * 1000)
  const units = raw.map(Math.floor)
  let rest = 1000 - units.reduce((sum, value) => sum + value, 0)
  raw.map((value, index) => [value - units[index], index]).sort((a, b) => b[0] - a[0]).forEach(([, index]) => { if (rest > 0) { units[index] += 1; rest -= 1 } })
  return list.map(([label, value], index) => ({ label, value, color: PALETTE[index % PALETTE.length], percent: units[index] / 10 }))
}

function Pie({ slices }: { slices: Slice[] }) {
  const [picked, setPicked] = useState<string | null>(null)
  let angle = -Math.PI / 2
  const point = (radius: number, a: number) => [100 + radius * Math.cos(a), 100 + radius * Math.sin(a)]
  const active = slices.find(slice => slice.label === picked)
  return <div className="grid gap-4 md:grid-cols-2">
    <svg viewBox="0 0 200 200" role="img" aria-label={slices.map(slice => `${slice.label} ${pct(slice.percent)}`).join(', ')} className="mx-auto w-full max-w-xs">
      {slices.map(slice => {
        const sweep = slice.percent / 100 * Math.PI * 2, from = angle, to = angle + sweep
        angle = to
        const [x1, y1] = point(96, from), [x2, y2] = point(96, to), [lx, ly] = point(62, from + sweep / 2)
        return <g key={slice.label} data-slice={slice.label} onClick={() => setPicked(slice.label)} className="cursor-pointer">
          {slices.length === 1 ? <circle cx="100" cy="100" r="96" fill={slice.color} /> : <path d={`M100 100 L${x1} ${y1} A96 96 0 ${sweep > Math.PI ? 1 : 0} 1 ${x2} ${y2} Z`} fill={slice.color} stroke="var(--card)" strokeWidth="1.5" />}
          {slice.percent >= 5 && <text x={slices.length === 1 ? 100 : lx} y={slices.length === 1 ? 100 : ly} textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="700" fill="#fff" stroke="#000" strokeWidth="2.4" paintOrder="stroke">{pct(slice.percent)}</text>}
        </g>
      })}
    </svg>
    <div>
      {active && <p role="status" className="mb-2 rounded-lg px-3 py-2 text-sm font-semibold" style={{ background: 'var(--soft)' }}>{active.label}: <span className="kept-amount">{money(active.value)}</span> ({pct(active.percent)})</p>}
      <ul>{slices.map(slice => <li key={slice.label}><button type="button" onClick={() => setPicked(slice.label)} className="flex w-full items-center gap-2 py-2 text-left text-sm">
        <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-sm" style={{ background: slice.color }} />
        <span className="min-w-0 flex-1 break-words">{slice.label}<span className="kept-muted kept-amount block text-xs">{money(slice.value)}</span></span><b>{pct(slice.percent)}</b>
      </button></li>)}</ul>
    </div>
  </div>
}

type ChartChoice = { main: 'pie' | 'group'; sub: 'expensePos' | 'incomePos' | 'expenseMethod' | 'savings' }
function Charts({ data, period, setPeriod, choice, setChoice }: { data: Data; period: Period; setPeriod: (next: Period) => void; choice: ChartChoice; setChoice: (next: ChartChoice) => void }) {
  const { start, end } = rangeOf(period)
  const sum = summarize(data, start, end)
  const entries: [string, number][] = choice.sub === 'expensePos' ? Object.entries(sum.byPos).map(([id, value]) => [posName(data, id), value])
    : choice.sub === 'incomePos' ? Object.entries(sum.incomeByPos).map(([id, value]) => [posName(data, id), value])
      : choice.sub === 'expenseMethod' ? Object.entries(sum.byMethod).map(([id, value]) => [methodName(data, id), value])
        : data.jars.map(jar => [jarName(data, jar.id), jarState(data, jar.id, end).value] as [string, number])
  const slices = toSlices(entries)
  const groups = data.pos.filter(pos => pos.kind === 'expense').map(pos => ({ pos, budget: proratedBudget(data, pos.id, start, end), spent: sum.byPos[pos.id] ?? 0 })).filter(group => group.budget > 0)
  const max = Math.max(1, ...groups.map(group => Math.max(group.budget, group.spent)))
  return <div className="space-y-4">
    <Chips items={[['pie', t('Pie', 'Lingkaran')], ['group', t('Grouped', 'Grup')]]} value={choice.main} onPick={main => setChoice({ ...choice, main: main as ChartChoice['main'] })} />
    {choice.main === 'pie' && <Chips items={[['expensePos', t('Expense by category', 'Pengeluaran per pos')], ['incomePos', t('Income by category', 'Pemasukan per pos')], ['expenseMethod', t('Expense by method', 'Pengeluaran per metode')], ['savings', t('Savings by type', 'Tabungan per jenis')]]} value={choice.sub} onPick={sub => setChoice({ ...choice, sub: sub as ChartChoice['sub'] })} />}
    <PeriodPicker value={period} onChange={setPeriod} />
    <p className="kept-muted text-xs">{fmtDate(start)} – {fmtDate(end)}</p>
    <Card>
      {choice.main === 'pie' ? (slices.length ? <Pie key={choice.sub} slices={slices} /> : <Empty text={t('No transactions yet', 'Belum ada transaksi')} />)
        : groups.length ? <div>
          <div className="mb-4 flex flex-wrap gap-4 text-sm"><span className="flex items-center gap-2"><i className="h-3 w-6 rounded-sm" style={{ background: PALETTE[2] }} />Budget</span><span className="flex items-center gap-2"><i className="h-3 w-6 rounded-sm" style={{ background: PALETTE[1] }} />{t('Spent', 'Realisasi')}</span></div>
          {groups.map(group => <div key={group.pos.id} data-group={group.pos.name} className="mb-4">
            <p className="mb-1 text-sm font-semibold">{group.pos.name}</p>
            {[[group.budget, PALETTE[2], 'Budget'], [group.spent, PALETTE[1], t('Spent', 'Realisasi')]].map(([value, color, label]) => <div key={String(label)} className="flex items-center gap-2">
              <div className="h-3 flex-1"><div title={String(label)} className="h-3 rounded-sm" style={{ width: `${Number(value) / max * 100}%`, background: String(color) }} /></div>
              <span className="kept-amount w-36 text-right text-xs">{money(Number(value))}</span>
            </div>)}
          </div>)}
        </div> : <Empty text={t('No budget in this period', 'Tidak ada budget pada periode ini')} />}
    </Card>
  </div>
}

// ---------- budget (FR-026 to FR-031) ----------
type BudgetModal = { type: 'set'; pos?: string } | { type: 'remove'; pos: string } | { type: 'alloc' } | { type: 'realloc'; pos: string } | { type: 'cancel'; entry: string } | null

function Budget({ data, change }: { data: Data; change: Change }) {
  const [month, setMonth] = useState(MONTH)
  const [modal, setModal] = useState<BudgetModal>(null)
  const past = month < MONTH
  const rows = budgetedPos(data, month)
  const unbudgeted = data.pos.filter(pos => pos.kind === 'expense' && !pos.deleted && !rows.some(row => row.id === pos.id))
  const total = budgetTotal(data, month), spent = spentTotal(data, month), status = statusOf(spent, total)
  const surplus = surplusBalance(data)
  const history = data.entries.slice().reverse()
  const source = (id: string) => (id === 'surplus' ? t('Surplus funds', 'Dana sisa') : posName(data, id))
  return <div className="space-y-4">
    <div className="grid gap-4 md:grid-cols-2">
      <Card title={t('Month', 'Bulan')}>
        <input type="month" aria-label={t('Budget month', 'Bulan budget')} value={month} onChange={event => event.target.value && setMonth(event.target.value)} />
        <p className="kept-muted mt-2 text-xs">{past ? t('Past months are read only.', 'Bulan yang sudah lewat hanya dapat dilihat.') : t('A new month starts as a copy of the previous one.', 'Bulan baru dimulai dengan salinan bulan sebelumnya.')}</p>
        {!past && <button className="kept-btn primary mt-3" onClick={() => setModal({ type: 'set' })}><Icon name="plus" className="h-4 w-4" />{t('Set budget', 'Atur budget')}</button>}
      </Card>
      <Card title={t('Total budget', 'Budget total')}>
        <p className="kept-amount text-2xl font-bold">{money(total)}</p>
        <Line label={t('Spent (all categories)', 'Realisasi (semua pos)')} value={<span className="kept-amount">{money(spent)}</span>} />
        <Line label={t('Remaining', 'Sisa')} value={<span className="kept-amount">{money(total - spent)}</span>} />
        <Bar value={status.percent ?? 100} color={status.color} />
        <p className="mt-2 text-sm font-semibold" style={{ color: readable(status.color) }}>{status.label}{status.percent !== null && ` · ${pct(status.percent)}`}</p>
      </Card>
    </div>
    <Card title={t('Surplus funds', 'Dana sisa')} action={<button className="kept-btn small" disabled={surplus <= 0 || month !== MONTH} onClick={() => setModal({ type: 'alloc' })}>{t('Allocate', 'Alokasikan')}</button>}>
      <p data-testid="surplus" className="kept-amount text-2xl font-bold">{money(surplus)}</p>
      {surplus < 0 && <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--bad)' }}>{t('Allocations exceed the surplus. Cancel one in the history.', 'Alokasi melebihi dana sisa. Batalkan salah satu di riwayat.')}</p>}
      <p className="kept-muted text-xs">{t('Unused budget from past months. It can go to any category, with or without a budget.', 'Sisa budget bulan-bulan lalu. Dapat dialokasikan ke pos mana pun, berbudget atau tidak.')}</p>
    </Card>
    <div className="grid gap-4 lg:grid-cols-2">
      {rows.map(pos => {
        const limit = effective(data, month, pos.id), used = realization(data, month, pos.id), state = statusOf(used, limit)
        const entries = activeEntries(data, month)
        const moved = entries.filter(entry => entry.to === pos.id && entry.type !== 'alloc').reduce((sum, entry) => sum + entry.amount, 0)
        const items: [string, () => void, boolean?][] = past ? [] : [[t('Change amount', 'Ubah nominal'), () => setModal({ type: 'set', pos: pos.id })], [t('Reallocate to this', 'Realokasi ke pos ini'), () => setModal({ type: 'realloc', pos: pos.id }), used <= limit || month !== MONTH], [t('Delete budget', 'Hapus budget'), () => setModal({ type: 'remove', pos: pos.id })]]
        return <Card key={pos.id}>
          <div data-budget={pos.name} className="flex items-start justify-between gap-2">
            <div><h3 className="font-semibold">{pos.name}</h3><p className="text-sm font-semibold" style={{ color: readable(state.color) }}>{state.label}{state.percent !== null && ` · ${pct(state.percent)}`}</p></div>
            {!past && <Menu label={`${t('Actions for budget', 'Aksi budget')} ${pos.name}`} items={items} />}
          </div>
          <Bar value={state.percent ?? 100} color={state.color} />
          <div className="mt-2">
            <Line label="Budget" value={<span className="kept-amount">{money(limit)}</span>} />
            <Line label={t('Spent', 'Realisasi')} value={<span className="kept-amount">{money(used)}</span>} />
            <Line label={t('Remaining', 'Sisa')} value={<span className="kept-amount">{money(limit - used)}{limit > 0 ? ` (${pct((limit - used) / limit * 100)})` : ''}</span>} />
          </div>
          {moved > 0 && <p className="mt-2 rounded-lg border px-3 py-2 text-xs font-semibold" style={{ borderColor: 'var(--info)', color: 'var(--info)' }}>{t('Reallocated Funds', 'Dana Realokasi')}: <span className="kept-amount">{money(moved)}</span>. {t('This category was Off Budget before.', 'Pos ini sebelumnya Off Budget.')}</p>}
        </Card>
      })}
    </div>
    {!rows.length && <Card><Empty text={t('No budget for this month', 'Belum ada budget bulan ini')} /></Card>}
    {unbudgeted.length > 0 && <Card title={t('Spending without a budget', 'Pengeluaran tanpa budget')}>
      {unbudgeted.map(pos => <Line key={pos.id} label={pos.name} value={<span className="kept-amount">{money(realization(data, month, pos.id))}</span>} />)}
    </Card>}
    <Card title={t('Surplus and reallocation history', 'Riwayat dana sisa dan realokasi')}>
      {history.map(entry => <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 border-b py-2.5 last:border-0" style={{ borderColor: 'var(--line)' }}>
        <div className="min-w-0"><p className="text-sm font-semibold">{source(entry.from)} → {posName(data, entry.to)} · <span className="kept-amount">{money(entry.amount)}</span></p>
          <p className="kept-muted text-xs">{fmtDate(entry.date)} · {fmtMonth(entry.month)} · {entry.type === 'alloc' ? t('Allocation', 'Alokasi') : entry.type === 'cover' ? t('Month-end cover', 'Penutupan pos minus') : t('Reallocation', 'Realokasi')}{entry.cancelled ? ` · ${t('cancelled', 'dibatalkan')}` : ''}</p></div>
        {!entry.cancelled && <button className="kept-btn small" onClick={() => setModal({ type: 'cancel', entry: entry.id })}>{t('Cancel entry', 'Batalkan')}</button>}
      </div>)}
      {!history.length && <Empty text={t('No history yet', 'Belum ada riwayat')} />}
    </Card>
    {modal?.type === 'set' && <SetBudget data={data} change={change} month={month} pos={modal.pos} onClose={() => setModal(null)} />}
    {modal?.type === 'alloc' && <Allocate data={data} change={change} onClose={() => setModal(null)} />}
    {modal?.type === 'realloc' && <Reallocate data={data} change={change} posId={modal.pos} onClose={() => setModal(null)} />}
    {modal?.type === 'remove' && <Modal title={t('Delete budget', 'Hapus budget')} note={`${posName(data, modal.pos)} · ${fmtMonth(month)}`} danger submit={t('Delete', 'Hapus')} onClose={() => setModal(null)} onSubmit={() => {
      const id = modal.pos
      change(draft => {
        const current = { ...baseBudgets(draft, month) }; delete current[id]; draft.budgets[month] = current
        draft.entries.forEach(entry => { if (!entry.cancelled && entry.month === month && (entry.to === id || entry.from === id)) entry.cancelled = TODAY })
      }, t('Budget deleted.', 'Budget dihapus.'))
      setModal(null)
    }}><p className="text-sm">{t('Transactions stay. Allocations and reallocations for this category in this month are cancelled.', 'Transaksi tetap ada. Alokasi dan realokasi pos ini pada bulan tersebut dibatalkan.')}</p></Modal>}
    {modal?.type === 'cancel' && <Modal title={t('Cancel this entry?', 'Batalkan entri ini?')} submit={t('Yes, cancel it', 'Ya, batalkan')} danger onClose={() => setModal(null)} onSubmit={() => {
      const id = modal.entry
      change(draft => { const entry = draft.entries.find(item => item.id === id); if (entry) entry.cancelled = TODAY }, t('Entry cancelled.', 'Entri dibatalkan.'))
      setModal(null)
    }}><p className="text-sm">{t('The amount returns to its source.', 'Nominal kembali ke sumbernya.')}</p></Modal>}
  </div>
}

function SetBudget({ data, change, month, pos, onClose }: { data: Data; change: Change; month: string; pos?: string; onClose: () => void }) {
  const [id, setId] = useState(pos ?? '')
  const [amount, setAmount] = useState(pos ? String(baseBudgets(data, month)[pos] ?? '') : '')
  const [error, setError] = useState('')
  return <Modal title={t('Set budget', 'Atur budget')} note={fmtMonth(month)} onClose={onClose} submit={t('Save', 'Simpan')} onSubmit={() => {
    if (parseMoney(amount) <= 0) return setError(t('Amount must be more than 0.', 'Nominal harus lebih dari 0.'))
    change(draft => { draft.budgets[month] = { ...baseBudgets(draft, month), [id]: parseMoney(amount) } }, t('Budget saved.', 'Budget tersimpan.'))
    onClose()
  }}>
    <Field label={t('Expense category', 'Pos pengeluaran')}><select name="pos" required value={id} disabled={Boolean(pos)} onChange={event => { setId(event.target.value); setAmount(String(baseBudgets(data, month)[event.target.value] ?? '')) }}><option value="">{t('Choose a category', 'Pilih pos')}</option>{data.pos.filter(item => item.kind === 'expense' && !item.deleted).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
    <Field label={t('Monthly amount', 'Nominal bulanan')}><input name="amount" required inputMode="decimal" value={amount} onChange={event => setAmount(event.target.value)} placeholder="Rp 0" /></Field>
    <ErrorText text={error} />
  </Modal>
}

function Allocate({ data, change, onClose }: { data: Data; change: Change; onClose: () => void }) {
  const [id, setId] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const surplus = surplusBalance(data)
  return <Modal title={t('Allocate surplus funds', 'Alokasikan dana sisa')} note={`${t('Available', 'Tersedia')}: ${money(surplus)} · ${fmtMonth(MONTH)}`} onClose={onClose} submit={t('Allocate', 'Alokasikan')} onSubmit={() => {
    const value = parseMoney(amount)
    if (value <= 0 || value > surplus) return setError(t('Enter an amount up to the available surplus.', 'Isi nominal sampai sebesar dana sisa.'))
    change(draft => { draft.entries.push({ id: uid(), type: 'alloc', month: MONTH, from: 'surplus', to: id, amount: value, date: TODAY }) }, t('Surplus allocated.', 'Dana sisa dialokasikan.'))
    onClose()
  }}>
    <Field label={t('To category', 'Ke pos')}><select name="pos" required value={id} onChange={event => setId(event.target.value)}><option value="">{t('Choose a category', 'Pilih pos')}</option>{data.pos.filter(item => item.kind === 'expense' && !item.deleted).map(item => <option key={item.id} value={item.id}>{item.name}{baseBudgets(data, MONTH)[item.id] === undefined ? ` (${t('no budget', 'tanpa budget')})` : ''}</option>)}</select></Field>
    <Field label={t('Amount', 'Nominal')}><input name="amount" required inputMode="decimal" value={amount} onChange={event => setAmount(event.target.value)} /></Field>
    <ErrorText text={error} />
  </Modal>
}

function Reallocate({ data, change, posId, onClose }: { data: Data; change: Change; posId: string; onClose: () => void }) {
  const [amounts, setAmounts] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const deficit = realization(data, MONTH, posId) - effective(data, MONTH, posId)
  const sources: [string, string, number][] = [
    ['surplus', t('Surplus funds', 'Dana sisa'), Math.max(0, surplusBalance(data))],
    ...budgetedPos(data, MONTH).filter(pos => pos.id !== posId).map(pos => [pos.id, pos.name, Math.max(0, effective(data, MONTH, pos.id) - realization(data, MONTH, pos.id))] as [string, string, number]),
  ]
  const usable = sources.filter(source => source[2] > 0).sort((a, b) => b[2] - a[2])
  return <Modal title={t('Reallocate', 'Realokasi')} note={`${posName(data, posId)}: ${t('over by', 'minus')} ${money(deficit)}`} onClose={onClose} submit={t('Move funds', 'Pindahkan')} onSubmit={() => {
    const picked = usable.map(([id, , left]) => ({ id, left, value: parseMoney(amounts[id]) })).filter(item => item.value > 0)
    if (!picked.length) return setError(t('Enter at least one amount.', 'Isi minimal satu nominal.'))
    if (picked.some(item => item.value > item.left)) return setError(t('An amount exceeds what is left in that source.', 'Ada nominal melebihi sisa sumbernya.'))
    change(draft => { picked.forEach(item => draft.entries.push({ id: uid(), type: 'realloc', month: MONTH, from: item.id, to: posId, amount: item.value, date: TODAY })) }, t('Funds reallocated.', 'Dana direalokasikan.'))
    onClose()
  }}>
    {usable.map(([id, label, left], index) => <Field key={id} label={`${label} · ${t('left', 'sisa')} ${money(left)}${index === 0 ? ` · ${t('suggested', 'disarankan')}` : ''}`}><input name={`from-${id}`} inputMode="decimal" value={amounts[id] ?? ''} onChange={event => setAmounts({ ...amounts, [id]: event.target.value })} placeholder="0" /></Field>)}
    {!usable.length && <Empty text={t('No source has money left.', 'Tidak ada sumber yang masih tersisa.')} />}
    <ErrorText text={error} />
  </Modal>
}

// ---------- savings (FR-033 to FR-036, FR-054) ----------
const MOVE_LABEL = (type: MoveType) => ({ deposit: t('Deposit', 'Setor'), withdraw: t('Withdraw', 'Tarik'), transfer: t('Move', 'Pindah'), value: t('Value update', 'Perubahan nilai'), adjust: t('Balance adjustment', 'Penyesuaian saldo') }[type])

function MoveForm({ data, change, initial, edit, onClose }: { data: Data; change: Change; initial?: Record<string, string>; edit?: Move; onClose: () => void }) {
  const [v, setV] = useState<Record<string, string>>(() => initial ?? (edit
    ? { id: edit.id, type: edit.type, date: edit.date, time: edit.time, jar: edit.jar ?? '', toJar: edit.toJar ?? '', method: edit.method ?? '', amount: String(edit.type === 'value' || edit.type === 'adjust' ? edit.value : edit.amount).replace('.', ',') }
    : { id: '', type: 'deposit', date: TODAY, time: NOW, jar: '', toJar: '', method: '', amount: '' }))
  const [error, setError] = useState('')
  const dirty = useRef(false)
  const set = (key: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { dirty.current = true; const value = event.target.value; setV(old => ({ ...old, [key]: value })) }
  const type = v.type as MoveType
  useEffect(() => { if (dirty.current && (type === 'deposit' || type === 'withdraw')) writeDraft({ form: 'move', values: v }) }, [v])
  const close = () => { writeDraft(null); onClose() }
  const jars = data.jars.filter(jar => !jar.deleted || jar.id === v.jar)
  const submit = () => {
    const amount = parseMoney(v.amount)
    if (type !== 'value' && type !== 'adjust' && amount <= 0) return setError(t('Amount must be more than 0.', 'Nominal harus lebih dari 0.'))
    if (isScheduled(v as { date: string; time: string })) return setError(t('Date and time cannot be in the future.', 'Tanggal dan jam tidak boleh di masa depan.'))
    if (type === 'transfer' && v.jar === v.toJar) return setError(t('Choose two different savings types.', 'Pilih dua jenis tabungan yang berbeda.'))
    const next: Move = { id: v.id || uid(), type, date: v.date, time: v.time, jar: type === 'adjust' ? undefined : v.jar, toJar: type === 'transfer' ? v.toJar : undefined, method: type === 'deposit' || type === 'withdraw' || type === 'adjust' ? v.method : undefined, amount }
    if (type === 'value') { next.value = amount; next.amount = 0 }
    // FR-054: selisih baru = saldo dimasukkan baru - (saldo dimasukkan lama - selisih lama).
    if (type === 'adjust') { next.value = amount; next.amount = amount - (edit ? (edit.value ?? 0) - edit.amount : methodBalance(data, v.method)) }
    const draft: Data = { ...data, moves: [...data.moves.filter(move => move.id !== next.id), next] }
    if (!jarsValid(draft)) return setError(t('This would make a savings type negative.', 'Ini membuat nilai tabungan menjadi negatif.'))
    change(d => { d.moves = [...d.moves.filter(move => move.id !== next.id), next] }, t('Saved.', 'Tersimpan.'))
    close()
  }
  const jarSelect = (key: 'jar' | 'toJar', label: string) => <Field label={label}><select name={key} required value={v[key]} onChange={set(key)}><option value="">{t('Choose a savings type', 'Pilih jenis tabungan')}</option>{jars.map(jar => <option key={jar.id} value={jar.id}>{jar.name} · {money(jarState(data, jar.id).value)}</option>)}</select></Field>
  return <Modal title={edit ? `${t('Edit', 'Ubah')}: ${MOVE_LABEL(type)}` : MOVE_LABEL(type)} onClose={close} onSubmit={submit} submit={t('Save', 'Simpan')}>
    {type !== 'adjust' && jarSelect('jar', type === 'transfer' ? t('From type', 'Dari jenis') : t('Savings type', 'Jenis tabungan'))}
    {type === 'transfer' && jarSelect('toJar', t('To type', 'Ke jenis'))}
    {(type === 'deposit' || type === 'withdraw') && <Field label={type === 'deposit' ? t('From method', 'Dari metode') : t('To method', 'Ke metode')}><select name="method" required value={v.method} onChange={set('method')}><option value="">{t('Choose a method', 'Pilih metode')}</option>{data.methods.filter(method => !method.deleted && (!method.archived || method.id === v.method)).map(method => <option key={method.id} value={method.id}>{method.name} · {money(methodBalance(data, method.id))}</option>)}</select></Field>}
    <Field label={type === 'value' ? t('Current value', 'Nilai terkini') : type === 'adjust' ? t('Actual balance', 'Saldo sebenarnya') : t('Amount', 'Nominal')}><input name="amount" required inputMode="decimal" value={v.amount} onChange={set('amount')} placeholder="Rp 0" /></Field>
    <div className="grid grid-cols-2 gap-3">
      <Field label={t('Date', 'Tanggal')}><input name="date" type="date" required max={TODAY} value={v.date} onChange={set('date')} /></Field>
      <Field label={t('Time (WIB)', 'Waktu (WIB)')}><input name="time" type="time" required value={v.time} onChange={set('time')} /></Field>
    </div>
    <ErrorText text={error} />
  </Modal>
}

function MoveRow({ data, move, diff, onEdit, onDelete }: { data: Data; move: Move; diff?: number; onEdit: () => void; onDelete: () => void }) {
  const what = move.type === 'adjust' ? methodName(data, move.method) : move.type === 'transfer' ? `${jarName(data, move.jar)} → ${jarName(data, move.toJar)}` : jarName(data, move.jar)
  return <div data-move={move.type} className="flex items-start justify-between gap-2 border-b py-3 last:border-0" style={{ borderColor: 'var(--line)' }}>
    <div className="min-w-0"><p className="text-sm font-semibold">{MOVE_LABEL(move.type)} · {what}</p><p className="kept-muted text-xs">{fmtDate(move.date)} {fmtTime(move.time)}{move.method && move.type !== 'adjust' ? ` · ${methodName(data, move.method)}` : ''}</p></div>
    <div className="ml-auto text-right">
      <p className="kept-amount text-sm font-semibold">{move.type === 'value' ? money(move.value ?? 0) : move.type === 'adjust' ? signed(move.amount) : money(move.amount)}</p>
      {move.type === 'value' && diff !== undefined && <p className="kept-muted text-xs">{t('Difference', 'Selisih')} <span className="kept-amount">{signed(diff)}</span></p>}
      {move.type === 'adjust' && <p className="kept-muted text-xs">{t('Balance set to', 'Saldo diisi')} <span className="kept-amount">{money(move.value ?? 0)}</span></p>}
    </div>
    <Menu label={`${t('Actions for entry', 'Aksi entri')} ${MOVE_LABEL(move.type)}`} items={[[t('Edit', 'Ubah'), onEdit], [t('Delete', 'Hapus'), onDelete]]} />
  </div>
}

function DeleteMove({ data, change, move, onClose }: { data: Data; change: Change; move: Move; onClose: () => void }) {
  const [error, setError] = useState('')
  return <Modal title={t('Delete this entry?', 'Hapus entri ini?')} note={MOVE_LABEL(move.type)} danger submit={t('Delete', 'Hapus')} onClose={onClose} onSubmit={() => {
    if (!jarsValid({ ...data, moves: data.moves.filter(item => item.id !== move.id) })) return setError(t('Rejected: a savings type would become negative.', 'Ditolak: nilai tabungan akan menjadi negatif.'))
    change(draft => { const item = draft.moves.find(entry => entry.id === move.id); if (item) item.deleted = TODAY }, t('Moved to trash.', 'Dipindahkan ke tong sampah.'))
    onClose()
  }}><p className="text-sm">{t('The entry goes to the trash and balances are recalculated.', 'Entri masuk tong sampah dan saldo dihitung ulang.')}</p><ErrorText text={error} /></Modal>
}

type SavingModal = { type: 'move'; initial?: Record<string, string>; edit?: Move } | { type: 'jar'; id?: string } | { type: 'delete'; id: string } | { type: 'removeMove'; move: Move } | null

function Savings({ data, change }: { data: Data; change: Change }) {
  const [modal, setModal] = useState<SavingModal>(null)
  const jars = data.jars.filter(jar => !jar.deleted)
  const start = (type: MoveType, jar = '') => setModal({ type: 'move', initial: { id: '', type, date: TODAY, time: NOW, jar, toJar: '', method: '', amount: '' } })
  const history = liveMoves(data).filter(move => move.type !== 'adjust').reverse()
  const diffs = Object.assign({}, ...data.jars.map(jar => jarState(data, jar.id).diffs)) as Record<string, number>
  return <div className="space-y-4">
    <section className="rounded-2xl p-5" style={{ background: 'var(--brand)', color: 'var(--on-brand)' }}>
      <p className="text-sm">{t('Total savings', 'Total tabungan')}</p><p className="kept-amount mt-1 text-2xl font-bold md:text-3xl">{money(totalSavings(data))}</p>
      <p className="mt-2 text-xs">{t('Kept apart from the available balance.', 'Terpisah dari saldo yang dapat dipakai.')}</p>
    </section>
    <div className="flex flex-wrap gap-2">
      <button className="kept-btn primary" onClick={() => start('deposit')}>{t('Deposit', 'Setor')}</button>
      <button className="kept-btn" onClick={() => start('withdraw')}>{t('Withdraw', 'Tarik')}</button>
      <button className="kept-btn" onClick={() => start('transfer')}>{t('Move between types', 'Pindah antar jenis')}</button>
      <button className="kept-btn" onClick={() => setModal({ type: 'jar' })}><Icon name="plus" className="h-4 w-4" />{t('New savings type', 'Jenis tabungan baru')}</button>
    </div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {jars.map(jar => {
        const value = jarState(data, jar.id).value
        const progress = jar.target ? value / jar.target * 100 : null
        return <Card key={jar.id}>
          <div data-jar={jar.name} className="flex items-start justify-between gap-2"><h3 className="font-semibold">{jar.name}</h3>
            <Menu label={`${t('Actions for', 'Aksi untuk')} ${jar.name}`} items={[[t('Deposit', 'Setor'), () => start('deposit', jar.id)], [t('Withdraw', 'Tarik'), () => start('withdraw', jar.id), value <= 0], [t('Update value', 'Perbarui nilai'), () => start('value', jar.id)], [t('Edit type and target', 'Ubah nama dan target'), () => setModal({ type: 'jar', id: jar.id })], [t('Delete type', 'Hapus jenis'), () => setModal({ type: 'delete', id: jar.id })]]} /></div>
          <p data-testid={`jar-${jar.id}`} className="kept-amount mt-2 text-xl font-bold">{money(value)}</p>
          {progress !== null ? <React.Fragment><Bar value={progress} color="var(--good)" /><p className="kept-muted mt-2 text-xs">{pct(progress)} {t('of', 'dari')} <span className="kept-amount">{money(jar.target!)}</span>{jar.targetDate ? ` · ${t('by', 'sebelum')} ${fmtDate(jar.targetDate)}` : ''}</p></React.Fragment> : <p className="kept-muted mt-2 text-xs">{t('No target', 'Tanpa target')}</p>}
        </Card>
      })}
    </div>
    <Card title={t('History (all types)', 'Riwayat (semua jenis)')}>
      {history.map(move => <MoveRow key={move.id} data={data} move={move} diff={diffs[move.id]} onEdit={() => setModal({ type: 'move', edit: move })} onDelete={() => setModal({ type: 'removeMove', move })} />)}
      {!history.length && <Empty text={t('No history yet', 'Belum ada riwayat')} />}
    </Card>
    {modal?.type === 'move' && <MoveForm data={data} change={change} initial={modal.initial} edit={modal.edit} onClose={() => setModal(null)} />}
    {modal?.type === 'jar' && <JarForm data={data} change={change} id={modal.id} onClose={() => setModal(null)} />}
    {modal?.type === 'delete' && <DeleteJar data={data} change={change} id={modal.id} onClose={() => setModal(null)} />}
    {modal?.type === 'removeMove' && <DeleteMove data={data} change={change} move={modal.move} onClose={() => setModal(null)} />}
  </div>
}

function JarForm({ data, change, id, onClose }: { data: Data; change: Change; id?: string; onClose: () => void }) {
  const jar = data.jars.find(item => item.id === id)
  const [name, setName] = useState(jar?.name ?? '')
  const [hasTarget, setHasTarget] = useState(Boolean(jar?.target))
  const [target, setTarget] = useState(jar?.target ? String(jar.target) : '')
  const [date, setDate] = useState(jar?.targetDate ?? '')
  const [error, setError] = useState('')
  return <Modal title={jar ? t('Edit savings type', 'Ubah jenis tabungan') : t('New savings type', 'Jenis tabungan baru')} note={t('A new type starts at Rp 0. Add money with Deposit.', 'Jenis baru mulai dari Rp 0. Isi lewat Setor.')} onClose={onClose} submit={t('Save', 'Simpan')} onSubmit={() => {
    if (!name.trim()) return setError(t('Name is required.', 'Nama wajib diisi.'))
    if (nameTaken(data.jars, name, id)) return setError(t('This name is already used.', 'Nama ini sudah dipakai.'))
    if (hasTarget && parseMoney(target) <= 0) return setError(t('Target must be more than 0.', 'Target harus lebih dari 0.'))
    const next: Jar = { id: id ?? uid(), name: name.trim(), target: hasTarget ? parseMoney(target) : undefined, targetDate: hasTarget && date ? date : undefined }
    change(draft => { const index = draft.jars.findIndex(item => item.id === next.id); if (index >= 0) draft.jars[index] = next; else draft.jars.push(next) }, t('Savings type saved.', 'Jenis tabungan tersimpan.'))
    onClose()
  }}>
    <Field label={t('Name', 'Nama')}><input name="name" required value={name} onChange={event => setName(event.target.value)} /></Field>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hasTarget} onChange={event => setHasTarget(event.target.checked)} />{t('This type has a target', 'Jenis ini punya target')}</label>
    {hasTarget && <React.Fragment><Field label={t('Target amount', 'Nominal target')}><input name="target" inputMode="decimal" value={target} onChange={event => setTarget(event.target.value)} /></Field><Field label={t('Target date (optional)', 'Tanggal target (opsional)')}><input type="date" value={date} onChange={event => setDate(event.target.value)} /></Field></React.Fragment>}
    <ErrorText text={error} />
  </Modal>
}

function DeleteJar({ data, change, id, onClose }: { data: Data; change: Change; id: string; onClose: () => void }) {
  const value = jarState(data, id).value
  const [destination, setDestination] = useState('')
  return <Modal title={t('Delete savings type', 'Hapus jenis tabungan')} note={`${jarName(data, id)} · ${money(value)}`} danger submit={value > 0 ? t('Move money and delete', 'Pindahkan dana lalu hapus') : t('Delete', 'Hapus')} onClose={onClose} onSubmit={() => {
    change(draft => {
      if (value > 0) {
        const [kind, target] = destination.split(':')
        draft.moves.push(kind === 'method' ? { id: uid(), type: 'withdraw', date: TODAY, time: NOW, jar: id, method: target, amount: value } : { id: uid(), type: 'transfer', date: TODAY, time: NOW, jar: id, toJar: target, amount: value })
      }
      const jar = draft.jars.find(item => item.id === id); if (jar) jar.deleted = TODAY
    }, t('Savings type moved to trash.', 'Jenis tabungan masuk tong sampah.'))
    onClose()
  }}>
    {value > 0 ? <Field label={t('This type still holds money. Where should it go?', 'Jenis ini masih berisi. Dananya dipindahkan ke mana?')}><select name="destination" required value={destination} onChange={event => setDestination(event.target.value)}>
      <option value="">{t('Choose a destination', 'Pilih tujuan')}</option>
      {data.methods.filter(method => !method.deleted && !method.archived).map(method => <option key={method.id} value={`method:${method.id}`}>{t('Withdraw to', 'Tarik ke')} {method.name}</option>)}
      {data.jars.filter(jar => !jar.deleted && jar.id !== id).map(jar => <option key={jar.id} value={`jar:${jar.id}`}>{t('Move to', 'Pindah ke')} {jar.name}</option>)}
    </select></Field> : <p className="text-sm">{t('The history stays visible.', 'Riwayatnya tetap tampil.')}</p>}
  </Modal>
}

// ---------- categories and payment methods (FR-005 to FR-008) ----------
type CatalogModal = { type: 'pos'; kind: Pos['kind']; id?: string } | { type: 'deletePos'; id: string } | { type: 'method'; id?: string; reactivate?: boolean } | { type: 'adjust'; id: string } | { type: 'history'; id: string } | { type: 'removeMethod'; id: string } | null

function Catalog({ data, change }: { data: Data; change: Change }) {
  const [tab, setTab] = useState<'expense' | 'income' | 'methods'>('expense')
  const [modal, setModal] = useState<CatalogModal>(null)
  const methods = data.methods.filter(method => !method.deleted)
  return <div className="space-y-4">
    <Chips items={[['expense', t('Expense categories', 'Pos pengeluaran')], ['income', t('Income categories', 'Pos pemasukan')], ['methods', t('Payment methods', 'Metode pembayaran')]]} value={tab} onPick={key => setTab(key as typeof tab)} />
    <button className="kept-btn primary" onClick={() => setModal(tab === 'methods' ? { type: 'method' } : { type: 'pos', kind: tab })}><Icon name="plus" className="h-4 w-4" />{tab === 'methods' ? t('Add method', 'Tambah metode') : t('Add category', 'Tambah pos')}</button>
    <Card>
      {tab !== 'methods' ? data.pos.filter(pos => pos.kind === tab && !pos.deleted).map(pos => <div key={pos.id} data-pos={pos.name} className="flex items-center justify-between gap-3 border-b py-3 last:border-0" style={{ borderColor: 'var(--line)' }}>
        <span className="min-w-0 break-words text-sm font-semibold">{pos.name}</span>
        <Menu label={`${t('Actions for', 'Aksi untuk')} ${pos.name}`} items={[[t('Rename', 'Ubah nama'), () => setModal({ type: 'pos', kind: pos.kind, id: pos.id })], [t('Delete', 'Hapus'), () => setModal({ type: 'deletePos', id: pos.id })]]} />
      </div>) : methods.map(method => {
        const balance = methodBalance(data, method.id)
        return <div key={method.id} data-method={method.name} className="flex items-center justify-between gap-3 border-b py-3 last:border-0" style={{ borderColor: 'var(--line)' }}>
          <div className="min-w-0"><p className="text-sm font-semibold">{method.name}{method.archived ? ` (${t('archived', 'arsip')})` : ''}</p><p className="kept-amount kept-muted text-xs">{money(balance)}</p></div>
          <Menu label={`${t('Actions for', 'Aksi untuk')} ${method.name}`} items={method.archived
            ? [[t('Reactivate', 'Aktifkan kembali'), () => nameTaken(data.methods, method.name, method.id) ? setModal({ type: 'method', id: method.id, reactivate: true }) : change(d => { d.methods.find(item => item.id === method.id)!.archived = false }, t('Method reactivated.', 'Metode aktif kembali.'))], [t('Adjust balance', 'Sesuaikan saldo'), () => setModal({ type: 'adjust', id: method.id })]]
            : [[t('Rename', 'Ubah nama'), () => setModal({ type: 'method', id: method.id })], [t('Adjust balance', 'Sesuaikan saldo'), () => setModal({ type: 'adjust', id: method.id })], [t('Adjustment history', 'Riwayat penyesuaian'), () => setModal({ type: 'history', id: method.id })], [t('Archive or delete', 'Arsipkan atau hapus'), () => setModal({ type: 'removeMethod', id: method.id })]]} />
        </div>
      })}
    </Card>
    {modal?.type === 'pos' && <PosForm data={data} change={change} kind={modal.kind} id={modal.id} onClose={() => setModal(null)} />}
    {modal?.type === 'deletePos' && <DeletePos data={data} change={change} id={modal.id} onClose={() => setModal(null)} />}
    {modal?.type === 'method' && <MethodForm data={data} change={change} id={modal.id} reactivate={modal.reactivate} onClose={() => setModal(null)} />}
    {modal?.type === 'adjust' && <MoveForm data={data} change={change} initial={{ id: '', type: 'adjust', date: TODAY, time: NOW, jar: '', toJar: '', method: modal.id, amount: '' }} onClose={() => setModal(null)} />}
    {modal?.type === 'history' && <AdjustHistory data={data} change={change} id={modal.id} onClose={() => setModal(null)} />}
    {modal?.type === 'removeMethod' && <RemoveMethod data={data} change={change} id={modal.id} onClose={() => setModal(null)} />}
  </div>
}

function PosForm({ data, change, kind, id, onClose }: { data: Data; change: Change; kind: Pos['kind']; id?: string; onClose: () => void }) {
  const [name, setName] = useState(data.pos.find(pos => pos.id === id)?.name ?? '')
  const [error, setError] = useState('')
  return <Modal title={id ? t('Rename category', 'Ubah nama pos') : t('Add category', 'Tambah pos')} note={kind === 'income' ? t('Income', 'Pemasukan') : t('Expense', 'Pengeluaran')} onClose={onClose} submit={t('Save', 'Simpan')} onSubmit={() => {
    if (!name.trim()) return setError(t('Name is required.', 'Nama wajib diisi.'))
    if (nameTaken(data.pos.filter(pos => pos.kind === kind), name, id)) return setError(t('This name is already used.', 'Nama ini sudah dipakai.'))
    change(draft => { if (id) draft.pos.find(pos => pos.id === id)!.name = name.trim(); else draft.pos.push({ id: uid(), name: name.trim(), kind }) }, t('Category saved.', 'Pos tersimpan.'))
    onClose()
  }}><Field label={t('Name', 'Nama')}><input name="name" required value={name} onChange={event => setName(event.target.value)} /></Field><ErrorText text={error} /></Modal>
}

function DeletePos({ data, change, id, onClose }: { data: Data; change: Change; id: string; onClose: () => void }) {
  const pos = data.pos.find(item => item.id === id)!
  const [target, setTarget] = useState('')
  return <Modal title={t('Delete category', 'Hapus pos')} note={pos.name} danger submit={t('Move and delete', 'Pindahkan lalu hapus')} onClose={onClose} onSubmit={() => {
    change(draft => {
      draft.tx.forEach(item => { if (item.pos === id && item.date.slice(0, 7) >= MONTH) item.pos = target })
      const months = new Set([MONTH, ...Object.keys(draft.budgets).filter(month => month > MONTH)])
      months.forEach(month => {
        const budget = { ...baseBudgets(draft, month) }
        if (budget[id] === undefined) return
        budget[target] = (budget[target] ?? 0) + budget[id]; delete budget[id]; draft.budgets[month] = budget
      })
      draft.entries.forEach(entry => { if (entry.month >= MONTH) { if (entry.to === id) entry.to = target; if (entry.from === id) entry.from = target; if (entry.from === entry.to) entry.cancelled = TODAY } })
      draft.pos.find(item => item.id === id)!.deleted = TODAY
    }, t('Category moved to trash.', 'Pos masuk tong sampah.'))
    onClose()
  }}>
    <Field label={t('Move this month and future data to', 'Pindahkan data bulan berjalan dan mendatang ke')}><select name="target" required value={target} onChange={event => setTarget(event.target.value)}><option value="">{t('Choose a category', 'Pilih pos')}</option>{data.pos.filter(item => item.kind === pos.kind && !item.deleted && item.id !== id).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
    <p className="kept-muted text-xs">{t('Past months stay as they are.', 'Bulan yang sudah lewat tidak berubah.')}</p>
  </Modal>
}

function MethodForm({ data, change, id, reactivate, onClose }: { data: Data; change: Change; id?: string; reactivate?: boolean; onClose: () => void }) {
  const [name, setName] = useState(data.methods.find(method => method.id === id)?.name ?? '')
  const [opening, setOpening] = useState('')
  const [error, setError] = useState('')
  return <Modal title={reactivate ? t('Choose another name', 'Pilih nama lain') : id ? t('Rename method', 'Ubah nama metode') : t('Add method', 'Tambah metode')} onClose={onClose} submit={t('Save', 'Simpan')} onSubmit={() => {
    if (!name.trim()) return setError(t('Name is required.', 'Nama wajib diisi.'))
    if (nameTaken(data.methods, name, id)) return setError(t('This name is already used.', 'Nama ini sudah dipakai.'))
    change(draft => { if (id) { const method = draft.methods.find(item => item.id === id)!; method.name = name.trim(); if (reactivate) method.archived = false } else draft.methods.push({ id: uid(), name: name.trim(), opening: parseMoney(opening) }) }, t('Method saved.', 'Metode tersimpan.'))
    onClose()
  }}>
    <Field label={t('Name', 'Nama')}><input name="name" required value={name} onChange={event => setName(event.target.value)} /></Field>
    {!id && <Field label={t('Opening balance (optional)', 'Saldo awal (opsional)')}><input name="opening" inputMode="decimal" value={opening} onChange={event => setOpening(event.target.value)} placeholder="0" /></Field>}
    <ErrorText text={error} />
  </Modal>
}

function RemoveMethod({ data, change, id, onClose }: { data: Data; change: Change; id: string; onClose: () => void }) {
  const balance = methodBalance(data, id)
  const hasHistory = data.tx.some(item => item.method === id || item.to === id) || data.moves.some(move => move.method === id)
  if (Math.abs(balance) > 0.004) return <Modal title={t('Balance is not Rp 0', 'Saldo belum Rp 0')} note={`${methodName(data, id)} · ${money(balance)}`} onClose={onClose}>
    <p className="text-sm">{t('Move the money with a transfer, or adjust the balance, before archiving or deleting this method.', 'Pindahkan dana lewat transfer atau sesuaikan saldo dulu sebelum mengarsipkan atau menghapus metode ini.')}</p>
  </Modal>
  return <Modal title={hasHistory ? t('Archive method', 'Arsipkan metode') : t('Delete method', 'Hapus metode')} note={methodName(data, id)} danger submit={hasHistory ? t('Archive', 'Arsipkan') : t('Delete', 'Hapus')} onClose={onClose} onSubmit={() => {
    change(draft => { const method = draft.methods.find(item => item.id === id)!; if (hasHistory) method.archived = true; else method.deleted = TODAY }, hasHistory ? t('Method archived.', 'Metode diarsipkan.') : t('Method moved to trash.', 'Metode masuk tong sampah.'))
    onClose()
  }}><p className="text-sm">{hasHistory ? t('It has history, so it is archived instead of deleted.', 'Metode ini punya riwayat, jadi diarsipkan, bukan dihapus.') : t('It goes to the trash.', 'Metode masuk tong sampah.')}</p></Modal>
}

function AdjustHistory({ data, change, id, onClose }: { data: Data; change: Change; id: string; onClose: () => void }) {
  const [edit, setEdit] = useState<Move | null>(null)
  const [remove, setRemove] = useState<Move | null>(null)
  const list = liveMoves(data).filter(move => move.type === 'adjust' && move.method === id).reverse()
  if (edit) return <MoveForm data={data} change={change} edit={edit} onClose={() => setEdit(null)} />
  if (remove) return <DeleteMove data={data} change={change} move={remove} onClose={() => setRemove(null)} />
  return <Modal title={t('Adjustment history', 'Riwayat penyesuaian')} note={methodName(data, id)} onClose={onClose}>
    {list.map(move => <MoveRow key={move.id} data={data} move={move} onEdit={() => setEdit(move)} onDelete={() => setRemove(move)} />)}
    {!list.length && <Empty text={t('No adjustments yet', 'Belum ada penyesuaian')} />}
  </Modal>
}

// ---------- trash (FR-016) ----------
type TrashRow = { key: string; type: string; name: string; deleted: string; restore: (draft: Data) => void; purge: (draft: Data) => void; locked: boolean; clash?: (newName: string) => boolean; rename?: (draft: Data, name: string) => void }
const trashRows = (data: Data): TrashRow[] => [
  ...data.tx.filter(item => item.deleted).map(item => ({ key: item.id, type: t('Transaction', 'Transaksi'), name: `${item.item} · ${money(item.amount)}`, deleted: item.deleted!, locked: false,
    restore: (d: Data) => { delete d.tx.find(x => x.id === item.id)!.deleted }, purge: (d: Data) => { d.tx = d.tx.filter(x => x.id !== item.id) } })),
  ...data.pos.filter(item => item.deleted).map(item => ({ key: item.id, type: t('Category', 'Pos'), name: item.name, deleted: item.deleted!,
    locked: data.tx.some(x => x.pos === item.id) || Object.values(data.budgets).some(budget => budget[item.id] !== undefined),
    restore: (d: Data) => { delete d.pos.find(x => x.id === item.id)!.deleted }, purge: (d: Data) => { d.pos = d.pos.filter(x => x.id !== item.id) },
    clash: (name: string) => nameTaken(data.pos.filter(x => x.kind === item.kind), name, item.id), rename: (d: Data, name: string) => { d.pos.find(x => x.id === item.id)!.name = name } })),
  ...data.methods.filter(item => item.deleted).map(item => ({ key: item.id, type: t('Payment method', 'Metode pembayaran'), name: item.name, deleted: item.deleted!, locked: false,
    restore: (d: Data) => { delete d.methods.find(x => x.id === item.id)!.deleted }, purge: (d: Data) => { d.methods = d.methods.filter(x => x.id !== item.id) },
    clash: (name: string) => nameTaken(data.methods, name, item.id), rename: (d: Data, name: string) => { d.methods.find(x => x.id === item.id)!.name = name } })),
  ...data.jars.filter(item => item.deleted).map(item => ({ key: item.id, type: t('Savings type', 'Jenis tabungan'), name: item.name, deleted: item.deleted!,
    locked: data.moves.some(move => move.jar === item.id || move.toJar === item.id),
    restore: (d: Data) => { delete d.jars.find(x => x.id === item.id)!.deleted }, purge: (d: Data) => { d.jars = d.jars.filter(x => x.id !== item.id) },
    clash: (name: string) => nameTaken(data.jars, name, item.id), rename: (d: Data, name: string) => { d.jars.find(x => x.id === item.id)!.name = name } })),
  ...data.moves.filter(item => item.deleted).map(item => ({ key: item.id, type: t('Savings or balance entry', 'Entri tabungan atau penyesuaian'), name: `${MOVE_LABEL(item.type)} · ${money(item.value ?? item.amount)}`, deleted: item.deleted!, locked: false,
    restore: (d: Data) => { delete d.moves.find(x => x.id === item.id)!.deleted }, purge: (d: Data) => { d.moves = d.moves.filter(x => x.id !== item.id) } })),
]

function Trash({ data, change, policy, go }: { data: Data; change: Change; policy: string; go: (page: string) => void }) {
  const [purge, setPurge] = useState<TrashRow | null>(null)
  const [renaming, setRenaming] = useState<TrashRow | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const rows = trashRows(data)
  const restore = (row: TrashRow) => {
    if (row.clash?.(row.name)) { setRenaming(row); setName(row.name); setError(''); return }
    if (!jarsValid((() => { const copy = JSON.parse(JSON.stringify(data)) as Data; row.restore(copy); return copy })())) return setError(t('Restoring this would make a savings type negative.', 'Memulihkan entri ini membuat nilai tabungan negatif.'))
    change(row.restore, t('Restored.', 'Dipulihkan.'))
  }
  return <div className="space-y-4">
    <p className="kept-muted text-sm">{t('Auto delete', 'Hapus otomatis')}: <b>{policy === 'never' ? t('Never', 'Tidak pernah') : `${policy} ${t('days', 'hari')}`}</b> <button className="kept-btn small ml-2" onClick={() => go('settings')}>{t('Change', 'Ubah')}</button></p>
    <ErrorText text={renaming ? '' : error} />
    <Card>
      {rows.map(row => <div key={row.key} data-trash={row.name} className="flex flex-wrap items-center justify-between gap-2 border-b py-3 last:border-0" style={{ borderColor: 'var(--line)' }}>
        <div className="min-w-0"><p className="break-words text-sm font-semibold">{row.name}</p><p className="kept-muted text-xs">{row.type} · {t('deleted', 'dihapus')} {fmtDate(row.deleted)}{row.locked ? ` · ${t('has history, cannot be deleted for good', 'masih punya riwayat, tidak bisa dihapus permanen')}` : ''}</p></div>
        <div className="flex gap-2"><button className="kept-btn small" onClick={() => restore(row)}>{t('Restore', 'Pulihkan')}</button><button className="kept-btn small" disabled={row.locked} onClick={() => setPurge(row)}>{t('Delete for good', 'Hapus permanen')}</button></div>
      </div>)}
      {!rows.length && <Empty text={t('Trash is empty', 'Tong sampah kosong')} />}
    </Card>
    {purge && <Modal title={t('Delete for good?', 'Hapus permanen?')} note={purge.name} danger submit={t('Delete for good', 'Hapus permanen')} onClose={() => setPurge(null)} onSubmit={() => { change(purge.purge, t('Deleted for good.', 'Terhapus permanen.')); setPurge(null) }}><p className="text-sm">{t('This cannot be undone.', 'Tindakan ini tidak dapat dibatalkan.')}</p></Modal>}
    {renaming && <Modal title={t('Choose another name', 'Pilih nama lain')} note={t('An active item already uses this name.', 'Nama ini sudah dipakai item aktif.')} submit={t('Restore', 'Pulihkan')} onClose={() => setRenaming(null)} onSubmit={() => {
      if (!name.trim() || renaming.clash!(name)) return setError(t('This name is already used.', 'Nama ini sudah dipakai.'))
      change(d => { renaming.restore(d); renaming.rename!(d, name.trim()) }, t('Restored.', 'Dipulihkan.')); setRenaming(null); setError('')
    }}><Field label={t('New name', 'Nama baru')}><input name="name" required value={name} onChange={event => setName(event.target.value)} /></Field><ErrorText text={error} /></Modal>}
  </div>
}

// ---------- exports (FR-037, FR-051, FR-048) ----------
const download = (name: string, content: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a'); link.href = url; link.download = name; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const exportAll = (data: Data, extra: { lastSync: string; pending: number; conflicts: unknown[]; rejected: unknown[] }) => {
  const cents = (key: string, value: unknown) => (typeof value === 'number' && ['amount', 'admin', 'opening', 'target', 'value'].includes(key) ? Math.round(value * 100) : value)
  const budgets = Object.fromEntries(Object.entries(data.budgets).map(([month, map]) => [month, Object.fromEntries(Object.entries(map).map(([pos, value]) => [pos, Math.round(value * 100)]))]))
  download('kept-data.json', JSON.stringify({ formatVersion: 1, exportedAt: `${TODAY}T${NOW}+07:00`, amountsIn: 'cents', lastSync: extra.lastSync, unsyncedChanges: extra.pending, ...data, budgets, draft: readDraft(), conflicts: extra.conflicts, rejected: extra.rejected }, cents, 2), 'application/json')
}

function ExportReport({ data }: { data: Data }) {
  const [sections, setSections] = useState<string[]>(['transactions', 'summary'])
  const [from, setFrom] = useState(`${MONTH}-01`)
  const [to, setTo] = useState(TODAY)
  const [done, setDone] = useState('')
  const options: [string, string][] = [['transactions', t('Transaction table', 'Tabel transaksi')], ['summary', t('Summary', 'Rekap')], ['budget', t('Budget vs spent', 'Budget vs realisasi')], ['savings', t('Savings', 'Tabungan')], ['charts', t('Charts', 'Diagram')]]
  const count = counted(data).filter(item => item.date >= from && item.date <= to).length
  return <Card title={t('Report', 'Laporan')}>
    <fieldset className="space-y-2"><legend className="mb-2 text-xs font-semibold">{t('Include', 'Isi laporan')}</legend>{options.map(([key, label]) => <label key={key} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sections.includes(key)} onChange={() => setSections(sections.includes(key) ? sections.filter(item => item !== key) : [...sections, key])} />{label}</label>)}</fieldset>
    <div className="mt-4 grid grid-cols-2 gap-3"><Field label={t('From', 'Dari')}><input type="date" value={from} onChange={event => setFrom(event.target.value)} /></Field><Field label={t('To', 'Sampai')}><input type="date" value={to} onChange={event => setTo(event.target.value)} /></Field></div>
    <div className="mt-4 flex flex-wrap gap-2">{['PDF', 'Excel'].map(format => <button key={format} className="kept-btn primary" disabled={!sections.length} onClick={() => setDone(`${format}: ${count ? `${count} ${t('transactions', 'transaksi')}` : t('No transactions yet', 'Belum ada transaksi')}, ${fmtDate(from)} – ${fmtDate(to)}. ${t('Prototype: no file is made.', 'Prototipe: berkas tidak dibuat.')}`)}>{t('Export', 'Ekspor')} {format}</button>)}</div>
    {done && <p role="status" className="mt-3 text-sm">{done}</p>}
  </Card>
}

// ---------- help (FR-049) ----------
function Help() {
  const topics: [string, string][] = [
    [t('Getting started', 'Memulai'), t('Add your payment methods with their opening balances, then record transactions with the + button. Set monthly budgets on the Budget page.', 'Tambahkan metode pembayaran beserta saldo awalnya, lalu catat transaksi lewat tombol +. Atur budget bulanan di halaman Budget.')],
    [t('Offline and sync', 'Offline dan sinkronisasi'), t('Changes are saved in this browser first and sent when you are online. The header shows the last sync time and how many changes are waiting. Do not clear site data while changes are waiting.', 'Perubahan disimpan di browser ini dulu lalu dikirim saat online. Bagian atas layar menampilkan waktu sinkron terakhir dan jumlah perubahan yang menunggu. Jangan hapus data situs selagi masih ada yang menunggu.')],
    [t('Conflicts and rejected changes', 'Konflik dan perubahan ditolak'), t('If two devices changed the same item, pick one version on the Conflicts page. If the server refuses a change, fix it, redirect it or discard it on the Rejected changes page.', 'Jika dua perangkat mengubah data yang sama, pilih salah satu versi di halaman Konflik. Jika server menolak perubahan, perbaiki, alihkan, atau buang di halaman Perubahan ditolak.')],
    [t('Surplus funds and reallocation', 'Dana sisa dan realokasi'), t('Unused budget from past months becomes surplus funds. You can allocate it to any category, or use it to cover a category that went over.', 'Sisa budget bulan lalu menjadi dana sisa. Dana itu bisa dialokasikan ke pos mana pun atau dipakai menutup pos yang minus.')],
    [t('Backup and export', 'Cadangan dan ekspor'), t('Settings > Export all data saves a JSON file. It is not encrypted, so keep it somewhere safe. Reports in PDF or Excel are on the Export page.', 'Pengaturan > Ekspor seluruh data menyimpan berkas JSON. Berkas itu tidak dienkripsi, jadi simpan di tempat aman. Laporan PDF atau Excel ada di halaman Ekspor.')],
    [t('Exporting the error log', 'Mengekspor log error'), t('Open Settings and choose Export error log. The log stays in your browser and is never sent automatically.', 'Buka Pengaturan lalu pilih Ekspor log error. Log tersimpan di browser dan tidak dikirim otomatis.')],
    [t('Install the app', 'Memasang aplikasi'), t('In a supporting browser choose Install in Settings, or use the browser menu. After the first load it opens offline.', 'Di browser yang mendukung, pilih Pasang di Pengaturan atau lewat menu browser. Setelah pemuatan pertama, aplikasi bisa dibuka offline.')],
    [t('Deleting your account', 'Menghapus akun'), t('Settings > Delete account. It needs a connection and cannot be undone. Export your data first.', 'Pengaturan > Hapus akun. Perlu koneksi dan tidak bisa dibatalkan. Ekspor data Anda terlebih dahulu.')],
  ]
  const [open, setOpen] = useState(0)
  return <div className="space-y-3">{topics.map(([title, text], index) => <section key={index} className="kept-card">
    <button aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)} className="flex w-full items-center justify-between gap-3 p-4 text-left text-sm font-semibold">{title}<span aria-hidden="true">{open === index ? '−' : '+'}</span></button>
    {open === index && <p className="kept-muted border-t px-4 py-3 text-sm leading-6" style={{ borderColor: 'var(--line)' }}>{text}</p>}
  </section>)}</div>
}

// ---------- conflicts and rejected changes (FR-042, FR-050) ----------
type Conflict = { id: string; local: Tx; server: Tx }
type Rejected = { id: string; name: string; reason: string }

function Conflicts({ data, conflicts, resolve }: { data: Data; conflicts: Conflict[]; resolve: (ids: string[], use: 'local' | 'server') => void }) {
  const version = (tx: Tx) => <React.Fragment>
    <p className="text-sm font-semibold">{tx.item}</p><p className="kept-amount text-lg font-bold">{money(tx.amount)}</p>
    <p className="kept-muted text-xs">{fmtDate(tx.date)} {fmtTime(tx.time)} · {posName(data, tx.pos)} · {methodName(data, tx.method)}</p>
  </React.Fragment>
  if (!conflicts.length) return <Card><Empty text={t('No conflicts', 'Tidak ada konflik')} /></Card>
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2"><button className="kept-btn" onClick={() => resolve(conflicts.map(item => item.id), 'local')}>{t('Use all from this device', 'Pakai semua versi perangkat ini')}</button><button className="kept-btn" onClick={() => resolve(conflicts.map(item => item.id), 'server')}>{t('Use all from server', 'Pakai semua versi server')}</button></div>
    {conflicts.map(item => <Card key={item.id} title={t('Same item changed on two devices', 'Data yang sama diubah di dua perangkat')}>
      <div data-conflict={item.id} className="grid gap-3 md:grid-cols-2">
        {([['local', t('This device', 'Perangkat ini'), item.local], ['server', 'Server', item.server]] as const).map(([side, label, tx]) => <div key={side} className="rounded-xl border p-3" style={{ borderColor: 'var(--line)' }}><p className="kept-muted mb-1 text-xs font-semibold">{label}</p>{version(tx)}<button className="kept-btn small mt-3" onClick={() => resolve([item.id], side)}>{t('Keep this version', 'Pakai versi ini')}</button></div>)}
      </div>
    </Card>)}
  </div>
}

function RejectedPage({ data, rejected, finish }: { data: Data; rejected: Rejected[]; finish: (id: string, action: 'fix' | 'redirect' | 'discard', name?: string) => void }) {
  const [fix, setFix] = useState<Rejected | null>(null)
  const [drop, setDrop] = useState<Rejected | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  if (!rejected.length) return <Card><Empty text={t('No rejected changes', 'Tidak ada perubahan ditolak')} /></Card>
  return <div className="space-y-4">
    {rejected.map(item => <Card key={item.id} title={`${t('New expense category', 'Pos pengeluaran baru')}: ${item.name}`}>
      <p className="text-sm">{t('Reason', 'Alasan')}: {item.reason}</p><p className="kept-muted mt-1 text-xs">{t('Not counted until resolved.', 'Belum dihitung sampai diselesaikan.')}</p>
      <div className="mt-3 flex flex-wrap gap-2"><button className="kept-btn small primary" onClick={() => { setFix(item); setName(`${item.name} 2`); setError('') }}>{t('Fix and resend', 'Perbaiki dan kirim ulang')}</button><button className="kept-btn small" onClick={() => finish(item.id, 'redirect')}>{t('Use the server one', 'Alihkan ke yang di server')}</button><button className="kept-btn small" onClick={() => setDrop(item)}>{t('Discard', 'Buang')}</button></div>
    </Card>)}
    {fix && <Modal title={t('Fix and resend', 'Perbaiki dan kirim ulang')} submit={t('Send', 'Kirim')} onClose={() => setFix(null)} onSubmit={() => {
      if (!name.trim() || nameTaken(data.pos.filter(pos => pos.kind === 'expense'), name)) return setError(t('This name is already used.', 'Nama ini sudah dipakai.'))
      finish(fix.id, 'fix', name.trim()); setFix(null)
    }}><Field label={t('New name', 'Nama baru')}><input name="name" required value={name} onChange={event => setName(event.target.value)} /></Field><ErrorText text={error} /></Modal>}
    {drop && <Modal title={t('Discard this change?', 'Buang perubahan ini?')} note={drop.name} danger submit={t('Discard', 'Buang')} onClose={() => setDrop(null)} onSubmit={() => { finish(drop.id, 'discard'); setDrop(null) }}><p className="text-sm">{t('This cannot be undone.', 'Tindakan ini tidak dapat dibatalkan.')}</p></Modal>}
  </div>
}


// ---------- landing and sign-in ----------
const formatRupiah = (value: number) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(value).replace(/\u00a0/g, ' ')

const budgetProgressColor = (percent: number) => {
  const value = Math.max(0, Math.min(100, percent))
  const mix = (from: number[], to: number[], ratio: number) => from.map((channel, index) => Math.round(channel + (to[index] - channel) * ratio))
  const rgb = value <= 80
    ? mix([47, 124, 82], [216, 165, 54], value / 80)
    : mix([216, 165, 54], [167, 67, 67], (value - 80) / 20)
  return `rgb(${rgb.join(', ')})`
}

function AuthPrototype({ onEnter, lang, onLang }: { onEnter: (name: string) => void; lang: Lang; onLang: () => void }) {
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'forgot'>('landing')
  const [error, setError] = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [verifying, setVerifying] = useState('')
  const [resent, setResent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [passwordValue, setPasswordValue] = useState('')
  const [activeFeature, setActiveFeature] = useState(0)
  const [previewBalance, setPreviewBalance] = useState(8245500)
  const [previewExpense, setPreviewExpense] = useState(88500)
  const [previewBudget, setPreviewBudget] = useState(77)
  const [previewBalanceVisible, setPreviewBalanceVisible] = useState(true)
  const [activeFaq, setActiveFaq] = useState<number | null>(0)
  const [landingScrollProgress, setLandingScrollProgress] = useState(0)
  const landingFeatures = [
    { number: '01', title: 'Catat setiap pergerakan', description: 'Pemasukan, pengeluaran, dan transfer tersusun otomatis dalam riwayat yang mudah ditelusuri.', metric: '5 transaksi', label: 'tercatat hari ini', value: 'Rp 7.411.500', tone: '#2f7c52' },
    { number: '02', title: 'Jaga budget tetap sehat', description: 'Lihat realisasi dan status setiap pos sebelum pengeluaran melewati batas yang kamu tetapkan.', metric: '77% terpakai', label: 'masih On Budget', value: 'Rp 1.150.000', tone: '#8a6410' },
    { number: '03', title: 'Dekatkan target tabungan', description: 'Pantau progres setiap tujuan dan lihat bagaimana setoran kecil membawamu semakin dekat.', metric: '75% tercapai', label: 'target dana darurat', value: 'Rp 7.500.000', tone: '#567568' },
  ]

  useEffect(() => {
    if (view !== 'landing') return
    let observer: IntersectionObserver | undefined
    const frame = window.requestAnimationFrame(() => {
      const elements = document.querySelectorAll<HTMLElement>('.kept-reveal')
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer?.unobserve(entry.target)
          }
        })
      }, { threshold: .16 })
      elements.forEach(element => observer?.observe(element))
    })
    return () => {
      window.cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }, [view])

  useEffect(() => {
    if (view !== 'landing') return
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      setLandingScrollProgress(maxScroll > 0 ? Math.min(100, window.scrollY / maxScroll * 100) : 0)
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [view])

  const submitLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string,string>
    if (!data.email || !data.password) return setError('Email dan kata sandi wajib diisi.')
    setError('')
    onEnter('')
  }

  const submitRegister = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string,string>
    if (!data.name || !data.email || !data.password) return setError('Semua data wajib diisi.')
    if (data.password.length < 8) return setError('Kata sandi minimal 8 karakter.')
    if (data.password !== data.confirmPassword) return setError('Konfirmasi kata sandi tidak sesuai.')
    setError('')
    setVerifying(data.name)
  }

  if (view === 'landing') return (
    <div onPointerMove={event=>{const rect=event.currentTarget.getBoundingClientRect();const x=(event.clientX-rect.width/2)/rect.width;const y=(event.clientY-window.innerHeight/2)/window.innerHeight;event.currentTarget.style.setProperty('--hero-rx',`${y*-2.2}deg`);event.currentTarget.style.setProperty('--hero-ry',`${x*3.2}deg`);event.currentTarget.style.setProperty('--hero-x',`${x*10}px`);event.currentTarget.style.setProperty('--hero-y',`${y*7}px`)}} onPointerLeave={event=>{event.currentTarget.style.setProperty('--hero-rx','0deg');event.currentTarget.style.setProperty('--hero-ry','0deg');event.currentTarget.style.setProperty('--hero-x','0px');event.currentTarget.style.setProperty('--hero-y','0px')}} className="kept-landing relative min-h-screen overflow-hidden bg-[#F4F1E9] text-[#173F32]">
      <div className="fixed inset-x-0 top-0 z-50 h-1 bg-[#173F32]/5"><div className="h-full bg-[#173F32] transition-[width] duration-150" style={{width:`${landingScrollProgress}%`}}/></div>
      <div className="pointer-events-none absolute -left-40 top-32 h-96 w-96 rounded-full bg-[#173F32]/5 blur-3xl"/>
      <div className="pointer-events-none absolute -right-32 top-64 h-[32rem] w-[32rem] rounded-full bg-[#d3a038]/8 blur-3xl"/>
      <header className="kept-nav-enter relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 py-5 md:px-10">
        <div className="flex items-center gap-3"><img src="/kept-logo-transparent.png" alt="Logo Kept" className="h-11 w-11 object-contain"/><div><p className="text-lg font-bold leading-none">Kept</p><p className="mt-1 text-xs text-[#173F32]/80 hidden sm:block">Your money, kept clear.</p></div></div>
        <nav className="hidden items-center gap-7 text-xs font-semibold text-[#173F32]/80 md:flex"><a href="#fitur" className="transition hover:text-[#173F32]">Fitur</a><a href="#cara-kerja" className="transition hover:text-[#173F32]">Cara kerja</a><a href="#privasi" className="transition hover:text-[#173F32]">Privasi</a></nav>
        <div className="flex items-center gap-1 whitespace-nowrap sm:gap-2"><button type="button" onClick={onLang} aria-label={lang==='en'?'Bahasa Indonesia':'English'} className="rounded-xl border border-[#173F32]/30 px-3 py-2.5 text-sm font-semibold">{lang==='en'?'ID':'EN'}</button><button onClick={()=>setView('login')} className="rounded-xl px-2 py-2.5 text-sm font-semibold hover:bg-[#173F32]/8 sm:px-4">Masuk</button><button onClick={()=>setView('register')} className="rounded-xl bg-[#173F32] px-3 py-2.5 text-sm font-semibold text-[#F4F1E9] sm:px-4">Buat akun</button></div>
      </header>
      <main className="relative z-10 mx-auto grid min-h-[calc(100vh-88px)] w-full max-w-[1440px] items-center gap-12 px-5 py-12 md:px-10 lg:grid-cols-[.9fr_1.1fr] lg:py-16">
        <section className="kept-fade-up">
          <span className="kept-bob inline-flex rounded-full border border-[#173F32]/15 bg-white px-3 py-1.5 text-xs font-semibold shadow-sm">Keuangan pribadi, lebih jernih</span>
          <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.08] tracking-[-0.045em] md:text-6xl">Kelola uangmu dengan tenang dan terarah.</h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#173F32]/80">Catat transaksi, atur budget, pantau tabungan, dan pahami kebiasaan finansialmu dalam satu tempat.</p>
          <div className="mt-8 flex flex-wrap gap-3"><button onClick={()=>setView('register')} className="rounded-xl bg-[#173F32] px-6 py-3.5 text-sm font-semibold text-[#F4F1E9] shadow-lg shadow-[#173F32]/15">Mulai sekarang →</button><button onClick={()=>setView('login')} className="rounded-xl border border-[#173F32]/20 bg-white px-6 py-3.5 text-sm font-semibold">Saya sudah punya akun</button></div>
          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs text-[#173F32]/80"><span>Berfungsi offline</span><span>Laptop & ponsel</span><span>Tanpa iklan</span></div>
        </section>
        <section className="relative kept-fade-up-delayed">
          <div className="absolute -inset-8 rounded-full bg-[#173F32]/5 blur-3xl"/>
          <div className="kept-hero-preview group relative overflow-visible rounded-[28px] border border-[#173F32]/15 bg-white p-4 shadow-2xl shadow-[#173F32]/10 transition duration-500 hover:shadow-[#173F32]/20 md:p-6">
            <div className="absolute -right-3 -top-4 z-20 flex items-center gap-2 rounded-full border border-[#173F32]/10 bg-white px-3 py-2 text-xs font-semibold shadow-lg"><span className="h-2 w-2 rounded-full bg-[#3e8d62] kept-pulse"/>Tersinkron otomatis</div>
            <div className="absolute -bottom-5 -left-4 z-20 hidden rounded-xl border border-[#173F32]/10 bg-[#F4F1E9] px-4 py-3 shadow-lg md:block"><p className="text-xs text-[#173F32]/80">Insight bulan ini</p><p className="mt-1 text-xs font-semibold">Pengeluaran turun 8%</p></div>
            <div className="rounded-2xl bg-[#173F32] p-6 text-[#F4F1E9]"><div className="flex items-start justify-between"><div><p className="text-xs text-[#F4F1E9]/80">Saldo yang dapat dipakai</p><p className="mt-2 whitespace-nowrap text-2xl font-bold transition-all sm:text-3xl">{previewBalanceVisible?formatRupiah(previewBalance):'Rp ••••••••'}</p></div><button onClick={()=>setPreviewBalanceVisible(value=>!value)} aria-label="Tampilkan atau sembunyikan saldo demo" className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20"><Icon name="eye" className="h-4 w-4"/></button></div><div className="mt-6 grid grid-cols-3 border-t border-white/15 pt-4 text-xs"><div><span className="text-white/80">MyBCA</span><b className="mt-1 block">Rp 4,12 jt</b></div><div><span className="text-white/80">Seabank</span><b className="mt-1 block">Rp 3,82 jt</b></div><div><span className="text-white/80">Tunai</span><b className="mt-1 block">Rp 305 rb</b></div></div></div>
            <div className="mt-4 grid grid-cols-2 gap-4"><div className="rounded-2xl border border-[#173F32]/10 p-4 transition group-hover:border-[#2f7c52]/30 group-hover:bg-[#e5f3e9]/40"><p className="text-xs text-[#173F32]/80">Pemasukan</p><b className="mt-2 block text-[#2f7c52]">Rp 7.500.000</b></div><div className="rounded-2xl border border-[#173F32]/10 p-4 transition group-hover:border-[#a74343]/25 group-hover:bg-[#f8e9e7]/40"><p className="text-xs text-[#173F32]/80">Pengeluaran</p><b className="mt-2 block text-[#a74343]">{formatRupiah(previewExpense)}</b></div></div>
            <div className="mt-4 rounded-2xl border border-[#173F32]/10 p-5"><div className="flex justify-between"><b className="text-sm">Budget Juni</b><span className="text-xs font-semibold">{previewBudget}%</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F4F1E9]"><div className="kept-progress-grow h-full rounded-full transition-all duration-500" style={{width:`${previewBudget}%`,backgroundColor:budgetProgressColor(previewBudget)}}/></div><div className="mt-4 flex items-center justify-between gap-2"><button onClick={()=>{setPreviewExpense(value=>value+25000);setPreviewBalance(value=>value-25000);setPreviewBudget(value=>Math.min(100,value+2))}} className="rounded-lg bg-[#173F32] px-3 py-2 text-xs font-semibold text-[#F4F1E9] transition hover:-translate-y-0.5">+ Simulasikan Rp25.000</button><button onClick={()=>{setPreviewExpense(88500);setPreviewBalance(8245500);setPreviewBudget(77)}} className="text-xs font-semibold text-[#173F32]/80 hover:text-[#173F32]">Reset demo</button></div></div>
          </div>
        </section>
      </main>
      <div className="relative z-10 overflow-hidden border-y border-[#173F32]/10 bg-white/45 py-3">
        <div className="kept-marquee flex w-max items-center gap-8 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.16em] text-[#173F32]/80">
          {[...Array(2)].flatMap((_,setIndex)=>['Pencatatan offline','Budget realtime','Tabungan terarah','Sinkronisasi otomatis','Tanpa iklan','Privasi terjaga'].map(item=><span key={`${setIndex}-${item}`} className="flex items-center gap-8"><i className="h-1.5 w-1.5 rounded-full bg-[#173F32]/35"/>{item}</span>))}
        </div>
      </div>
      <section id="fitur" className="relative z-10 mx-auto w-full max-w-[1440px] scroll-mt-8 px-5 pb-20 md:px-10">
        <div className="kept-reveal border-t border-[#173F32]/10 pt-14"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#173F32]/80">Semua yang kamu butuhkan</p><h2 className="mt-3 text-2xl font-bold md:text-3xl">Satu ruang untuk seluruh keputusan finansialmu.</h2></div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {[['01','Catat tanpa repot','Pemasukan, pengeluaran, dan transfer tersusun dalam satu riwayat yang jelas.'],['02','Budget yang adaptif','Pantau realisasi dan sisa budget dengan status warna yang mudah dipahami.'],['03','Target lebih nyata','Lacak tabungan dan lihat progresmu bergerak setiap kali dana ditambahkan.']].map(([number,title,description],index)=><div key={number} onPointerMove={event=>{const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--tilt-x',`${((event.clientY-rect.top)/rect.height-.5)*-5}deg`);event.currentTarget.style.setProperty('--tilt-y',`${((event.clientX-rect.left)/rect.width-.5)*5}deg`)}} onPointerLeave={event=>{event.currentTarget.style.setProperty('--tilt-x','0deg');event.currentTarget.style.setProperty('--tilt-y','0deg')}} className="kept-tilt-card group rounded-2xl border border-[#173F32]/12 bg-white/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#173F32]/30 hover:bg-white hover:shadow-xl hover:shadow-[#173F32]/8" style={{transitionDelay:`${index*80}ms`}}><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#173F32] text-xs font-bold text-[#F4F1E9] transition group-hover:rotate-3">{number}</span><h3 className="mt-5 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#173F32]/80">{description}</p></div>)}
          </div>
        </div>
      </section>
      <section id="cara-kerja" className="relative z-10 bg-[#173F32] py-20 text-[#F4F1E9]">
        <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 md:px-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div className="kept-reveal"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Kept dalam keseharianmu</p><h2 className="mt-4 max-w-lg text-3xl font-bold leading-tight md:text-4xl">Dari catatan kecil menjadi keputusan yang lebih baik.</h2><p className="mt-4 max-w-lg text-sm leading-7 text-white/80">Pilih salah satu alur untuk melihat bagaimana Kept menerjemahkan data harian menjadi insight yang bisa langsung dipahami.</p>
            <div className="mt-8 space-y-2">{landingFeatures.map((feature,index)=><button key={feature.number} onClick={()=>setActiveFeature(index)} className={`flex w-full items-center gap-4 rounded-xl p-4 text-left transition ${activeFeature===index?'bg-[#F4F1E9] text-[#173F32]':'text-white/80 hover:bg-white/5 hover:text-white'}`}><span className={`grid h-8 w-8 place-items-center rounded-lg text-xs font-bold ${activeFeature===index?'bg-[#173F32] text-[#F4F1E9]':'border border-white/15'}`}>{feature.number}</span><span className="text-sm font-semibold">{feature.title}</span><span className="ml-auto">→</span></button>)}</div>
          </div>
          <div className="kept-reveal relative overflow-hidden rounded-[28px] border border-white/10 bg-[#F4F1E9] p-6 text-[#173F32] shadow-2xl md:p-9">
            <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full" style={{backgroundColor:`${landingFeatures[activeFeature].tone}18`}}/>
            <div key={activeFeature} className="kept-feature-swap relative"><div className="flex items-center justify-between"><span className="rounded-full px-3 py-1 text-xs font-semibold" style={{backgroundColor:`${landingFeatures[activeFeature].tone}18`,color:'#173F32'}}>Live preview</span><span className="text-xs text-[#173F32]/80">Juni 2026</span></div><h3 className="mt-8 text-2xl font-bold">{landingFeatures[activeFeature].title}</h3><p className="mt-3 max-w-xl text-sm leading-6 text-[#173F32]/80">{landingFeatures[activeFeature].description}</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-[#173F32]/10 bg-white p-5"><p className="text-xs text-[#173F32]/80">{landingFeatures[activeFeature].label}</p><p className="mt-2 text-2xl font-bold">{landingFeatures[activeFeature].metric}</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-[#F4F1E9]"><div className="h-full w-[77%] rounded-full transition-all duration-500" style={{backgroundColor:landingFeatures[activeFeature].tone}}/></div></div><div className="rounded-2xl border border-[#173F32]/10 bg-white p-5"><p className="text-xs text-[#173F32]/80">Nilai terkini</p><p className="mt-2 text-2xl font-bold" style={{color:landingFeatures[activeFeature].tone}}>{landingFeatures[activeFeature].value}</p><p className="mt-5 text-xs text-[#173F32]/80">Diperbarui beberapa detik lalu</p></div></div>
            </div>
          </div>
        </div>
      </section>
      <section className="relative z-10 px-5 pb-8 pt-14 md:px-10">
        <div className="kept-reveal mx-auto grid w-full max-w-[1200px] gap-10 lg:grid-cols-[.65fr_1.35fr]">
          <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#173F32]/80">Pertanyaan umum</p><h2 className="mt-3 text-3xl font-bold leading-tight">Kenali Kept sebelum mulai.</h2><p className="mt-4 text-sm leading-6 text-[#173F32]/80">Klik pertanyaan untuk membuka jawabannya. Prototype ini menggambarkan alur produk sebelum integrasi backend.</p></div>
          <div className="space-y-3">{[
            ['Apakah Kept dapat digunakan tanpa internet?','Ya. Sesuai rancangan produk, fitur inti akan menyimpan data di perangkat terlebih dahulu dan melakukan sinkronisasi saat koneksi tersedia.'],
            ['Apakah data terhubung langsung ke rekening bank?','Tidak. Kept tidak terhubung ke API bank. Metode seperti MyBCA atau Seabank hanya digunakan sebagai label sumber dana.'],
            ['Apakah data di laptop dan ponsel sama?','Pada implementasi produksi, keduanya memakai satu akun dan data tersinkron lewat server. Prototype ini masih menggunakan state lokal frontend.'],
            ['Apakah Kept memiliki iklan atau pelacakan?','Tidak. Grand design Kept tidak menggunakan iklan dan tidak mengirim data analitik pihak ketiga.'],
          ].map(([question,answer],index)=><div key={question} onPointerMove={event=>{const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--spot-x',`${event.clientX-rect.left}px`);event.currentTarget.style.setProperty('--spot-y',`${event.clientY-rect.top}px`)}} className="kept-spotlight-card overflow-hidden rounded-2xl border border-[#173F32]/12 bg-white/75 transition hover:-translate-y-0.5 hover:border-[#173F32]/25 hover:shadow-lg hover:shadow-[#173F32]/5" style={{transitionDelay:`${index*65}ms`}}><button onClick={()=>setActiveFaq(activeFaq===index?null:index)} className="relative z-10 flex w-full items-center justify-between gap-5 p-5 text-left"><span className="text-sm font-semibold">{question}</span><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-lg transition-all duration-300 ${activeFaq===index?'rotate-45 bg-[#173F32] text-[#F4F1E9] shadow-md':'bg-[#173F32]/8'}`}>+</span></button><div className={`relative z-10 grid transition-[grid-template-rows] duration-300 ${activeFaq===index?'grid-rows-[1fr]':'grid-rows-[0fr]'}`}><div className="overflow-hidden"><p className={`border-t border-[#173F32]/8 px-5 py-4 text-sm leading-6 text-[#173F32]/80 transition duration-500 ${activeFaq===index?'translate-y-0 opacity-100':'-translate-y-2 opacity-0'}`}>{answer}</p></div></div></div>)}</div>
        </div>
      </section>
      <section id="privasi" className="relative z-10 px-5 pb-14 pt-6 md:px-10">
        <div onPointerMove={event=>{const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--spot-x',`${event.clientX-rect.left}px`);event.currentTarget.style.setProperty('--spot-y',`${event.clientY-rect.top}px`)}} className="kept-reveal kept-spotlight-card group relative mx-auto flex w-full max-w-[1360px] flex-col items-start justify-between gap-8 overflow-hidden rounded-[28px] bg-white p-8 shadow-xl shadow-[#173F32]/5 md:flex-row md:items-center md:p-12"><div className="kept-privacy-ring pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border border-[#173F32]/8"/><div className="relative z-10"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#173F32]/80">Dibuat untuk data pribadimu</p><h2 className="mt-3 max-w-2xl text-2xl font-bold md:text-3xl">Tanpa iklan. Tanpa pelacakan. Tetap dapat digunakan saat offline.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[#173F32]/80">Kept membantu mengelola uang tanpa menjadikan kebiasaan finansialmu sebagai produk.</p><div className="mt-6 flex flex-wrap gap-2">{['Data milikmu','Offline-first','Tanpa analytics'].map((item,index)=><span key={item} className="kept-privacy-chip rounded-full border border-[#173F32]/10 bg-[#F4F1E9] px-3 py-1.5 text-xs font-semibold" style={{animationDelay:`${index*.2}s`}}>{item}</span>)}</div></div><button onClick={()=>setView('register')} className="kept-shine relative z-10 shrink-0 rounded-xl bg-[#173F32] px-6 py-3.5 text-sm font-semibold text-[#F4F1E9] shadow-lg transition group-hover:-translate-y-1 group-hover:shadow-xl">Buat akun prototype →</button></div>
      </section>
      <footer className="relative z-10 border-t border-[#173F32]/10 px-5 py-7 md:px-10"><div className="mx-auto flex max-w-[1440px] flex-col gap-3 text-xs text-[#173F32]/80 sm:flex-row sm:items-center sm:justify-between"><span className="flex items-center gap-2"><i className="kept-footer-dot h-2 w-2 rounded-full bg-[#3e8d62]"/>Kept · Personal Finance Tracker</span><span className="transition hover:text-[#173F32]">Frontend prototype aplikasi web</span></div></footer>
    </div>
  )

  if (verifying) return (
    <div className="grid min-h-screen place-items-center bg-[#F4F1E9] p-5 text-[#173F32]">
      <div className="w-full max-w-md rounded-3xl bg-white p-8">
        <h1 className="text-2xl font-bold">Periksa email kamu</h1>
        <p className="mt-3 text-sm leading-6 text-[#173F32]/80">Kami mengirim tautan verifikasi yang berlaku 24 jam. Akun baru dapat dipakai setelah diverifikasi.</p>
        {resent&&<p role="status" className="mt-3 rounded-xl bg-[#e5f3e9] p-3 text-sm">Email verifikasi dikirim ulang (simulasi).</p>}
        <button onClick={()=>onEnter(verifying)} className="mt-6 w-full rounded-xl bg-[#173F32] p-3.5 text-sm font-semibold text-[#F4F1E9]">Saya sudah verifikasi (simulasi)</button>
        <button onClick={()=>setResent(true)} className="mt-3 w-full rounded-xl border border-[#173F32]/30 p-3.5 text-sm font-semibold">Kirim ulang email</button>
      </div>
    </div>
  )

  const isRegister = view === 'register'
  const isForgot = view === 'forgot'
  return (
    <div className="grid min-h-screen bg-[#F4F1E9] text-[#173F32] lg:grid-cols-[.85fr_1.15fr]">
      <aside onPointerMove={event=>{const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--pointer-x',`${(event.clientX-rect.left-rect.width/2)*.045}px`);event.currentTarget.style.setProperty('--pointer-y',`${(event.clientY-rect.top-rect.height/2)*.045}px`)}} onPointerLeave={event=>{event.currentTarget.style.setProperty('--pointer-x','0px');event.currentTarget.style.setProperty('--pointer-y','0px')}} className="kept-auth-panel relative hidden overflow-hidden bg-[#173F32] p-10 text-[#F4F1E9] lg:flex lg:flex-col lg:justify-between">
        <div className="kept-panel-grid pointer-events-none absolute inset-0 opacity-30"/>
        <div className="kept-scanline pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"/>
        <div className="kept-parallax-glow pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 rounded-full bg-[#b9dcc5]/[.055] blur-3xl"/>
        <div className="kept-ring-one pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full border border-white/10"/>
        <div className="kept-ring-two pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full border border-white/10"/>
        <div className="kept-glow-orb pointer-events-none absolute left-[18%] top-[18%] h-44 w-44 rounded-full bg-white/[.035] blur-2xl"/>
        <div className="kept-data-stream pointer-events-none absolute left-[52%] top-[13%] h-[24%] border-l border-dashed border-white/10"><span className="absolute -left-1 top-0 h-2 w-2 rounded-full bg-[#b9dcc5] shadow-[0_0_14px_rgba(185,220,197,.7)]"/></div>
        <div className="kept-particle kept-particle-one pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-white/30"/>
        <div className="kept-particle kept-particle-two pointer-events-none absolute h-1 w-1 rounded-full bg-[#d3a038]/60"/>
        <div className="kept-particle kept-particle-three pointer-events-none absolute h-2 w-2 rounded-full border border-white/25"/>
        <svg className="kept-sparkline pointer-events-none absolute left-[8%] top-[15%] h-36 w-[84%] opacity-25" viewBox="0 0 500 120" fill="none" aria-hidden="true">
          <path className="kept-sparkline-grid" d="M0 100H500M0 60H500M0 20H500" stroke="white" strokeOpacity=".12" strokeDasharray="3 8"/>
          <path className="kept-sparkline-path" d="M0 92C38 90 55 68 89 72C122 76 137 45 175 52C210 59 230 25 264 34C300 44 322 67 354 52C391 35 407 13 445 26C470 34 482 20 500 14" stroke="#B9DCC5" strokeWidth="2.2" strokeLinecap="round"/>
          <circle className="kept-sparkline-dot" cx="500" cy="14" r="5" fill="#D3A038"/>
        </svg>
        <div className="kept-orbit-system pointer-events-none absolute right-[19%] top-[43%] h-20 w-20 rounded-full border border-white/[.08]"><span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20"/><i className="kept-orbit-dot absolute h-2.5 w-2.5 rounded-full bg-[#d3a038] shadow-[0_0_12px_rgba(211,160,56,.55)]"/></div>
        <button onClick={()=>setView('landing')} className="kept-auth-brand relative z-10 flex w-fit items-center gap-4 text-left"><span className="kept-logo-aura grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#F4F1E9] p-1.5 shadow-sm transition duration-500 hover:rotate-3 hover:scale-105"><img src="/kept-logo-transparent.png" alt="Logo Kept" className="h-full w-full object-contain"/></span><div><p className="text-lg font-bold leading-none">Kept</p><p className="mt-1.5 text-xs text-white/80">Your money, kept clear.</p></div></button>
        <div className="kept-float-card-a absolute right-[10%] top-[24%] rounded-xl border border-white/10 bg-white/[.07] px-4 py-3 shadow-xl backdrop-blur-sm"><p className="text-xs text-white/80">Pemasukan baru</p><p className="mt-1 text-xs font-semibold text-[#b9dcc5]">+ Rp 500.000</p></div>
        <div className="kept-float-card-c absolute left-[10%] top-[28%] rounded-xl border border-white/10 bg-white/[.06] px-4 py-3 shadow-xl backdrop-blur-sm"><p className="text-xs text-white/80">Target tabungan</p><p className="mt-1 text-xs font-semibold">75% tercapai</p></div>
        <div className="kept-float-card-d absolute bottom-[34%] right-[9%] rounded-xl border border-white/10 bg-white/[.06] px-4 py-3 shadow-xl backdrop-blur-sm"><p className="text-xs text-white/80">Pengeluaran tercatat</p><p className="mt-1 text-xs font-semibold text-[#efb5aa]">− Rp 25.000</p></div>
        <div className="kept-float-card-b absolute bottom-[22%] left-[12%] rounded-xl border border-white/10 bg-white/[.07] px-4 py-3 shadow-xl backdrop-blur-sm"><p className="text-xs text-white/80">Budget bulan ini</p><div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-white/10"><div className="kept-budget-flow h-full w-[77%] rounded-full bg-[#d3a038]"/></div><p className="mt-1 text-xs text-white/80">77% terpakai</p></div>
        <div className="kept-auth-copy relative z-10"><p className="kept-quote max-w-md text-3xl font-semibold leading-tight">“Kejelasan finansial dimulai dari satu catatan kecil.”</p><p className="mt-5 text-sm text-white/80">Simpan, pahami, dan rencanakan uangmu.</p></div>
        <p className="kept-auth-footer relative z-10 text-xs text-white/80">Kept · Personal Finance Tracker</p>
      </aside>
      <main className="relative flex items-center justify-center overflow-hidden p-5 py-12">
        <div className="kept-form-ambient pointer-events-none absolute right-[-10%] top-[-10%] h-72 w-72 rounded-full bg-[#173F32]/[.035] blur-3xl"/>
        <div className="kept-form-ambient-alt pointer-events-none absolute bottom-[-12%] left-[8%] h-52 w-52 rounded-full bg-[#d3a038]/[.05] blur-3xl"/>
        <div key={view} className="kept-auth-form relative w-full max-w-md">
          <div className="absolute right-0 -top-3"><button type="button" onClick={onLang} aria-label={lang==='en'?'Bahasa Indonesia':'English'} className="rounded-xl border border-[#173F32]/30 px-3 py-2.5 text-sm font-semibold">{lang==='en'?'ID':'EN'}</button></div>
          <button onClick={()=>{setView('landing');setError('')}} className="group mb-8 flex items-center gap-2 text-xs font-semibold text-[#173F32]/80 transition hover:text-[#173F32]"><span className="transition-transform group-hover:-translate-x-1">←</span>Kembali ke halaman utama</button>
          <div className="mb-8 flex items-center gap-3 lg:hidden"><img src="/kept-logo-transparent.png" alt="Logo Kept" className="h-10 w-10 object-contain"/><b>Kept</b></div>
          <h1 className="text-3xl font-bold tracking-tight">{isForgot?'Lupa kata sandi':isRegister?'Buat akun Kept':'Selamat datang kembali'}</h1>
          <p className="mt-2 text-sm leading-6 text-[#173F32]/80">{isForgot?'Masukkan email untuk menerima tautan reset.':isRegister?'Mulai kelola keuanganmu dengan lebih terarah.':'Masuk untuk melanjutkan ke dashboard Kept.'}</p>
          {isForgot ? <form onSubmit={event=>{event.preventDefault();setResetSent(true)}} className="kept-auth-fields mt-8 space-y-5">
            <label className="block text-xs font-semibold">Email<input name="email" required type="email" placeholder="nama@email.com" className="mt-2 w-full rounded-xl border border-[#173F32]/20 bg-white p-3.5 text-sm outline-none focus:border-[#173F32]"/></label>
            {resetSent&&<p className="rounded-xl bg-[#e5f3e9] p-3 text-xs text-[#2f7c52]">Jika email ini terdaftar, tautan reset sudah dikirim dan berlaku 1 jam. Prototipe: tidak ada email nyata.</p>}
            <button className="kept-shine w-full rounded-xl bg-[#173F32] p-3.5 text-sm font-semibold text-[#F4F1E9]">Kirim tautan reset</button>
            <button type="button" onClick={()=>setView('login')} className="w-full text-sm font-semibold">Kembali ke login</button>
          </form> : <form onSubmit={isRegister?submitRegister:submitLogin} className="kept-auth-fields mt-8 space-y-4">
            {isRegister&&<label className="block text-xs font-semibold">Nama lengkap<input name="name" required maxLength={50} placeholder="Nama lengkap" className="mt-2 w-full rounded-xl border border-[#173F32]/20 bg-white p-3.5 text-sm outline-none focus:border-[#173F32]"/></label>}
            <label className="block text-xs font-semibold">Email<input name="email" required type="email" placeholder="nama@email.com" className="mt-2 w-full rounded-xl border border-[#173F32]/20 bg-white p-3.5 text-sm outline-none focus:border-[#173F32]"/></label>
            <label className="block text-xs font-semibold">Kata sandi<div className="relative mt-2"><input name="password" required type={showPassword?'text':'password'} value={passwordValue} onChange={event=>setPasswordValue(event.target.value)} placeholder="Minimal 8 karakter" className="w-full rounded-xl border border-[#173F32]/20 bg-white p-3.5 pr-20 text-sm outline-none transition focus:border-[#173F32] focus:shadow-[0_0_0_3px_rgba(23,63,50,.08)]"/><button type="button" onClick={()=>setShowPassword(value=>!value)} className="absolute inset-y-0 right-3 text-xs font-semibold text-[#173F32]/80">{showPassword?'Sembunyikan':'Tampilkan'}</button></div>{isRegister&&passwordValue&&<div className="mt-2 flex items-center gap-2"><div className="flex flex-1 gap-1">{[1,2,3].map(level=><span key={level} className={`h-1 flex-1 rounded-full ${passwordValue.length>=(level===1?1:level===2?8:12)?'bg-[#173F32]':'bg-[#173F32]/10'}`}/>)}</div><span className="text-xs font-normal text-[#173F32]/80">{passwordValue.length>=12?'Kuat':passwordValue.length>=8?'Cukup':'Lemah'}</span></div>}</label>
            {isRegister&&<label className="block text-xs font-semibold">Konfirmasi kata sandi<input name="confirmPassword" required type="password" placeholder="Ulangi kata sandi" className="mt-2 w-full rounded-xl border border-[#173F32]/20 bg-white p-3.5 text-sm outline-none focus:border-[#173F32]"/></label>}
            {!isRegister&&<div className="flex items-center justify-between"><span/><button type="button" onClick={()=>setView('forgot')} className="text-xs font-semibold">Lupa kata sandi?</button></div>}
            {error&&<p className="rounded-xl bg-[#a74343]/10 p-3 text-xs text-[#a74343]">{error}</p>}
            <button className="kept-shine w-full rounded-xl bg-[#173F32] p-3.5 text-sm font-semibold text-[#F4F1E9] transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#173F32]/15">{isRegister?'Buat akun':'Masuk'}</button>
          </form>}
          {!isForgot&&<p className="mt-6 text-center text-sm text-[#173F32]/80">{isRegister?'Sudah punya akun?':'Belum punya akun?'} <button onClick={()=>{setView(isRegister?'login':'register');setError('')}} className="font-semibold text-[#173F32]">{isRegister?'Masuk':'Daftar sekarang'}</button></p>}
          <p className="mt-8 rounded-xl bg-[#173F32]/5 p-3 text-center text-xs text-[#173F32]/80">Prototype frontend — data akun tidak disimpan dan autentikasi tidak terhubung ke server.</p>
        </div>
      </main>
    </div>
  )
}


// ---------- settings ----------
type Sim = { online: boolean; newVersion: boolean; clockOff: boolean }
type SettingsProps = {
  data: Data; change: Change; lang: Lang; setLang: (lang: Lang) => void; theme: string; setTheme: (theme: string) => void; policy: string; setPolicy: (policy: string) => void
  sim: Sim; unresolved: number; pending: number; say: (text: string) => void; logout: (reason?: string) => void; exportData: () => void
  simulate: (action: 'offline' | 'conflict' | 'rejected' | 'version' | 'clock' | 'session' | 'reset') => void
}
function Settings({ data, change, lang, setLang, theme, setTheme, policy, setPolicy, sim, unresolved, pending, say, logout, exportData, simulate }: SettingsProps) {
  const [name, setName] = useState(data.name)
  const [modal, setModal] = useState<'password' | 'all' | 'delete' | 'logout' | 'export' | null>(null)
  const [form, setForm] = useState({ old: '', next: '', confirm: '' })
  const [error, setError] = useState('')
  const open = (next: typeof modal) => { setModal(next); setError(''); setForm({ old: '', next: '', confirm: '' }) }
  const needNet = !sim.online && <p className="kept-muted text-xs">{t('Needs a connection.', 'Perlu koneksi internet.')}</p>
  const askLogout = () => (pending || unresolved ? open('logout') : logout())
  return <div className="grid gap-4 lg:grid-cols-2">
    <Card title={t('Profile', 'Profil')}>
      <form onSubmit={event => { event.preventDefault(); if (name.trim()) change(d => { d.name = name.trim() }, t('Name saved.', 'Nama tersimpan.')) }} className="flex items-end gap-2">
        <div className="flex-1"><Field label={t('Name', 'Nama')}><input name="ownerName" required maxLength={50} value={name} onChange={event => setName(event.target.value)} /></Field></div>
        <button className="kept-btn primary" disabled={!sim.online}>{t('Save', 'Simpan')}</button>
      </form>{needNet}
    </Card>
    <Card title={t('Display', 'Tampilan')}>
      <Field label={t('Language', 'Bahasa')}><select name="language" value={lang} onChange={event => setLang(event.target.value as Lang)}><option value="en">English</option><option value="id">Bahasa Indonesia</option></select></Field>
      <div className="mt-3"><Field label={t('Theme', 'Tema')}><select name="theme" value={theme} onChange={event => setTheme(event.target.value)}><option value="light">{t('Light', 'Terang')}</option><option value="dark">{t('Dark', 'Gelap')}</option></select></Field></div>
    </Card>
    <Card title={t('Data', 'Data')}>
      <Field label={t('Empty the trash automatically', 'Kosongkan tong sampah otomatis')}><select name="policy" value={policy} onChange={event => setPolicy(event.target.value)}><option value="never">{t('Never', 'Tidak pernah')}</option>{['7', '30', '90'].map(days => <option key={days} value={days}>{days} {t('days', 'hari')}</option>)}</select></Field>
      <div className="mt-3 flex flex-wrap gap-2"><button className="kept-btn" onClick={() => open('export')}>{t('Export all data', 'Ekspor seluruh data')}</button>
        <button className="kept-btn" onClick={() => download('kept-error-log.txt', `${TODAY} ${NOW} info prototype: no errors recorded\n`, 'text/plain')}>{t('Export error log', 'Ekspor log error')}</button>
        <button className="kept-btn" onClick={() => say(t('Prototype: a supporting browser would show its install prompt here.', 'Prototipe: browser yang mendukung akan menampilkan ajakan pasang di sini.'))}>{t('Install app', 'Pasang aplikasi')}</button></div>
    </Card>
    <Card title={t('Account', 'Akun')}>
      <div className="flex flex-wrap gap-2">
        <button className="kept-btn" disabled={!sim.online} onClick={() => open('password')}>{t('Change password', 'Ganti kata sandi')}</button>
        <button className="kept-btn" disabled={!sim.online} onClick={() => open('all')}>{t('Log out of all devices', 'Keluar dari semua perangkat')}</button>
        <button className="kept-btn" onClick={askLogout}>{t('Log out', 'Keluar')}</button>
        <button className="kept-btn danger" disabled={!sim.online} onClick={() => open('delete')}>{t('Delete account', 'Hapus akun')}</button>
      </div>{needNet}
    </Card>
    <Card title={t('Prototype simulation', 'Simulasi prototipe')} className="lg:col-span-2">
      <p className="kept-muted mb-3 text-xs">{t('These buttons only exist in the prototype, to show states that need a server.', 'Tombol ini hanya ada di prototipe, untuk memperlihatkan keadaan yang butuh server.')}</p>
      <div className="flex flex-wrap gap-2">
        <button className="kept-btn small" onClick={() => simulate('offline')}>{sim.online ? t('Go offline', 'Jadi offline') : t('Go online', 'Jadi online')}</button>
        <button className="kept-btn small" onClick={() => simulate('conflict')}>{t('Create a conflict', 'Buat konflik')}</button>
        <button className="kept-btn small" onClick={() => simulate('rejected')}>{t('Create a rejected change', 'Buat perubahan ditolak')}</button>
        <button className="kept-btn small" onClick={() => simulate('version')}>{t('New version available', 'Versi baru tersedia')}</button>
        <button className="kept-btn small" onClick={() => simulate('clock')}>{t('Wrong device clock', 'Jam perangkat meleset')}</button>
        <button className="kept-btn small" onClick={() => simulate('session')}>{t('30 days without activity', '30 hari tidak aktif')}</button>
        <button className="kept-btn small" onClick={() => simulate('reset')}>{t('Reset sample data', 'Ulang data contoh')}</button>
      </div>
    </Card>
    {modal === 'export' && <Modal title={t('Export all data', 'Ekspor seluruh data')} submit={t('Download JSON', 'Unduh JSON')} onClose={() => open(null)} onSubmit={() => { exportData(); open(null) }}><p className="text-sm">{t('The file is not encrypted. It holds your name and all your data, including the trash, but no password.', 'Berkas tidak dienkripsi. Isinya nama Anda dan seluruh data termasuk tong sampah, tanpa kata sandi.')}</p></Modal>}
    {modal === 'password' && <Modal title={t('Change password', 'Ganti kata sandi')} submit={t('Save', 'Simpan')} onClose={() => open(null)} onSubmit={() => {
      if (form.next.length < 8) return setError(t('The new password needs at least 8 characters.', 'Kata sandi baru minimal 8 karakter.'))
      if (form.next !== form.confirm) return setError(t('The confirmation does not match.', 'Konfirmasi tidak sama.'))
      open(null); say(t('Password changed. Other devices are signed out.', 'Kata sandi diganti. Sesi di perangkat lain diakhiri.'))
    }}>
      {([['old', t('Current password', 'Kata sandi lama')], ['next', t('New password', 'Kata sandi baru')], ['confirm', t('Repeat new password', 'Ulangi kata sandi baru')]] as const).map(([key, label]) => <Field key={key} label={label}><input name={key} type="password" required value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} /></Field>)}
      <ErrorText text={error} />
    </Modal>}
    {modal === 'all' && <Modal title={t('Log out of all devices?', 'Keluar dari semua perangkat?')} danger submit={t('Log out everywhere', 'Keluar di semua')} onClose={() => open(null)} onSubmit={() => logout()}><p className="text-sm">{t('Other devices lose access within 1 hour. A lost device that never goes online cannot be reached.', 'Perangkat lain kehilangan akses paling lambat 1 jam. Perangkat hilang yang tidak pernah online tidak bisa dijangkau.')}</p></Modal>}
    {modal === 'logout' && <Modal title={t('Some changes are not finished', 'Masih ada yang belum selesai')} danger submit={t('Log out and lose them', 'Tetap keluar dan hilangkan')} onClose={() => open(null)} onSubmit={() => logout()}><p className="text-sm">{t('Not yet synced', 'Belum tersinkron')}: <b>{pending}</b>. {t('Unresolved conflicts and rejected changes', 'Konflik dan perubahan ditolak')}: <b>{unresolved}</b>. {t('Logging out removes the data in this browser.', 'Keluar menghapus data di browser ini.')}</p></Modal>}
    {modal === 'delete' && <Modal title={t('Delete account', 'Hapus akun')} note={t('This cannot be undone. Export your data first.', 'Tidak dapat dibatalkan. Ekspor data Anda lebih dulu.')} danger submit={t('Delete account', 'Hapus akun')} onClose={() => open(null)} onSubmit={() => {
      if (!form.old) return setError(t('Enter your password.', 'Isi kata sandi.'))
      logout(t('Account deleted (simulation). Registration is open again.', 'Akun dihapus (simulasi). Pendaftaran dibuka kembali.'))
    }}><Field label={t('Password', 'Kata sandi')}><input name="old" type="password" required value={form.old} onChange={event => setForm({ ...form, old: event.target.value })} /></Field><ErrorText text={error} /></Modal>}
  </div>
}

// ---------- application ----------
const PAGES = (): [string, string, IconName][] => [
  ['home', t('Dashboard', 'Beranda'), 'home'], ['transactions', t('Transactions', 'Transaksi'), 'list'], ['charts', t('Charts', 'Diagram'), 'chart'], ['budget', 'Budget', 'wallet'],
  ['savings', t('Savings', 'Tabungan'), 'target'], ['catalog', t('Categories & methods', 'Pos & metode'), 'panel'], ['export', t('Export', 'Ekspor'), 'sync'], ['trash', t('Trash', 'Tong sampah'), 'more'],
  ['conflicts', t('Conflicts', 'Konflik'), 'sync'], ['rejected', t('Rejected changes', 'Perubahan ditolak'), 'sync'], ['settings', t('Settings', 'Pengaturan'), 'settings'], ['help', t('Help', 'Bantuan'), 'eye'],
]

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  LANG = lang
  const [signedIn, setSignedIn] = useState(false)
  const [notice, setNotice] = useState('')
  const [data, setData] = useState<Data>(() => seed('Valen'))
  const [page, setPage] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useState('light')
  const [policy, setPolicy] = useState('never')
  const [hidden, setHidden] = useState(false)
  const [period, setPeriod] = useState<Period>({ key: 'm1', from: `${MONTH}-01`, to: TODAY })
  const [chart, setChart] = useState<ChartChoice>(() => { try { return JSON.parse(localStorage.getItem('kept-chart') ?? '') } catch { return { main: 'pie', sub: 'expensePos' } } })
  const [txForm, setTxForm] = useState<{ edit?: Tx; initial?: Record<string, string> } | null>(null)
  const [moveDraft, setMoveDraft] = useState<Record<string, string> | null>(null)
  const [removing, setRemoving] = useState<Tx | null>(null)
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null)
  const [alerts, setAlerts] = useState<string[]>([])
  const [sim, setSim] = useState<Sim>({ online: true, newVersion: false, clockOff: false })
  const [pending, setPending] = useState(0)
  const [lastSync, setLastSync] = useState(NOW)
  const [conflicts, setConflicts] = useState<Conflict[]>([])
  const [rejected, setRejected] = useState<Rejected[]>([])
  const toastTimer = useRef<number>(0)

  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => { try { localStorage.setItem('kept-chart', JSON.stringify(chart)) } catch { /* penyimpanan tidak tersedia */ } }, [chart])
  useEffect(() => { window.scrollTo(0, 0) }, [page, signedIn])

  const say = (text: string, undo?: () => void) => {
    window.clearTimeout(toastTimer.current)
    setToast({ text, undo })
    toastTimer.current = window.setTimeout(() => setToast(null), 6000)
  }

  // Peringatan budget (FR-032) dan saldo negatif (FR-017).
  const checkWarnings = (before: Data, after: Data) => {
    const found = warnings(after)
    after.methods.filter(method => !method.deleted).forEach(method => {
      const now = methodBalance(after, method.id)
      if (now < -0.004 && now < methodBalance(before, method.id) - 0.004) found.push(t(`${method.name} balance is now negative: ${money(now)}.`, `Saldo ${method.name} menjadi negatif: ${money(now)}.`))
    })
    if (found.length) setAlerts(found)
  }

  const change: Change = (fn, message) => {
    const next = JSON.parse(JSON.stringify(data)) as Data
    fn(next)
    checkWarnings(data, next)
    setData(next)
    if (!sim.online) setPending(value => value + 1); else setLastSync(NOW)
    if (message) say(message)
  }

  const removeTx = (tx: Tx) => setRemoving(tx)
  const confirmRemove = () => {
    const tx = removing!
    change(d => { d.tx.find(item => item.id === tx.id)!.deleted = TODAY })
    say(t('Transaction moved to trash.', 'Transaksi masuk tong sampah.'), () => {
      setData(current => ({ ...current, tx: current.tx.map(item => { if (item.id !== tx.id) return item; const { deleted, ...rest } = item; return rest }) }))
      setToast(null)
    })
    setRemoving(null)
  }

  const enter = (name: string) => {
    if (name) setData(current => ({ ...current, name }))
    setSignedIn(true); setNotice(''); setPage('home')
    const draft = readDraft()
    if (draft?.form === 'tx') setTxForm({ initial: draft.values, edit: data.tx.find(item => item.id === draft.values.id) })
    if (draft?.form === 'move') setMoveDraft(draft.values)
  }
  const logout = (reason = '') => { setSignedIn(false); setNotice(reason); setTxForm(null); setAlerts([]); setToast(null) }

  const simulate: SettingsProps['simulate'] = action => {
    if (action === 'offline') {
      if (sim.online) say(t('Offline. Changes stay in this browser.', 'Offline. Perubahan disimpan di browser ini.'))
      else { say(t('Back online. Changes synced.', 'Online lagi. Perubahan tersinkron.')); setPending(0); setLastSync(NOW) }
      setSim({ ...sim, online: !sim.online })
    }
    if (action === 'conflict') {
      const tx = data.tx.find(item => !item.deleted && item.kind === 'expense')!
      setConflicts([{ id: uid(), local: { ...tx, amount: tx.amount + 1500 }, server: { ...tx, amount: tx.amount + 4000, item: `${tx.item} (${t('phone', 'ponsel')})` } }])
      setPage('conflicts')
    }
    if (action === 'rejected') {
      const existing = data.pos.find(pos => pos.kind === 'expense' && !pos.deleted)!
      setRejected([{ id: uid(), name: existing.name, reason: t('a category with this name already exists on the server.', 'sudah ada pos dengan nama ini di server.') }])
      setPage('rejected')
    }
    if (action === 'version') setSim({ ...sim, newVersion: true })
    if (action === 'clock') setSim({ ...sim, clockOff: true })
    if (action === 'session') {
      if (!sim.online) return say(t('Offline: you stay signed in. It applies when you are online again.', 'Offline: tetap masuk. Berlaku saat online lagi.'))
      logout(t('Please sign in again: this browser was not used for more than 30 days.', 'Silakan masuk lagi: browser ini tidak dipakai lebih dari 30 hari.'))
    }
    if (action === 'reset') { setData(seed(data.name)); setConflicts([]); setRejected([]); setPending(0); setAlerts([]); writeDraft(null); say(t('Sample data restored.', 'Data contoh dipulihkan.')) }
  }

  const resolve = (ids: string[], use: 'local' | 'server') => {
    const chosen = conflicts.filter(item => ids.includes(item.id))
    change(d => chosen.forEach(item => { const index = d.tx.findIndex(tx => tx.id === item.local.id); if (index >= 0) d.tx[index] = use === 'local' ? item.local : item.server }), t('Conflict resolved.', 'Konflik diselesaikan.'))
    setConflicts(conflicts.filter(item => !ids.includes(item.id)))
  }
  const finishRejected = (id: string, action: 'fix' | 'redirect' | 'discard', name?: string) => {
    if (action === 'fix') change(d => { d.pos.push({ id: uid(), name: name!, kind: 'expense' }) }, t('Sent again and accepted.', 'Terkirim ulang dan diterima.'))
    else say(action === 'redirect' ? t('Now using the category on the server.', 'Sekarang memakai pos yang ada di server.') : t('Change discarded.', 'Perubahan dibuang.'))
    setRejected(rejected.filter(item => item.id !== id))
  }

  const dark = theme === 'dark'
  if (!signedIn) return <React.Fragment>
    {notice && <p role="status" className="fixed inset-x-0 top-0 z-[60] bg-[#173F32] px-4 py-3 text-center text-sm font-semibold text-[#F4F1E9]">{notice}</p>}
    <AuthPrototype onEnter={enter} lang={lang} onLang={() => setLang(lang === 'en' ? 'id' : 'en')} />
  </React.Fragment>

  const pages = PAGES().filter(([key]) => (key !== 'conflicts' || conflicts.length || page === key) && (key !== 'rejected' || rejected.length || page === key))
  const unresolved = conflicts.length + rejected.length
  const title = PAGES().find(([key]) => key === page)![1]
  const go = (next: string) => { setPage(next); setMenuOpen(false) }
  const count = (key: string) => (key === 'conflicts' ? conflicts.length : key === 'rejected' ? rejected.length : 0)
  const navButton = ([key, label, icon]: [string, string, IconName]) => <button key={key} onClick={() => go(key)} aria-current={page === key ? 'page' : undefined} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold" style={page === key ? { background: 'var(--brand)', color: 'var(--on-brand)' } : undefined}><Icon name={icon} className="h-4 w-4 shrink-0" /><span className="flex-1">{label}</span>{count(key) > 0 && <b className="rounded-full px-2 text-xs" style={{ background: 'var(--bad)', color: 'var(--card)' }}>{count(key)}</b>}</button>
  const tab = (key: string, label: string, icon: IconName) => <button onClick={() => go(key)} aria-current={page === key ? 'page' : undefined} className="flex min-w-0 flex-col items-center gap-1 py-2 text-xs font-semibold" style={{ color: page === key ? 'var(--ink)' : 'var(--muted)' }}><Icon name={icon} /><span className="max-w-full truncate">{label}</span></button>

  return <div className={`kept-app min-h-screen ${dark ? 'kept-dark' : ''}`}>
    <style>{THEME_CSS}</style>
    <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-1 overflow-y-auto border-r p-4 md:flex" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
      <div className="mb-4 flex items-center gap-3 px-2"><img src="/kept-logo-transparent.png" alt="Logo Kept" className="h-9 w-9 rounded-lg object-contain" style={{ background: '#F4F1E9' }} /><b className="text-lg">Kept</b></div>
      {pages.map(navButton)}
    </aside>
    <main className="px-4 pb-28 pt-4 md:ml-60 md:px-8 md:pb-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p role="status" className="kept-muted flex items-center gap-2 text-xs font-semibold"><span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: sim.online ? 'var(--good)' : 'var(--warn)' }} />{sim.online ? `${t('Synced', 'Tersinkron')} · Last updated ${fmtTime(lastSync)}` : `${t('Offline', 'Offline')} · ${pending} ${t('changes not yet synced', 'perubahan belum tersinkron')}`}</p>
        </header>
        {sim.newVersion && <div className="kept-card mb-3 flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><span>{t('A new version is ready.', 'Versi baru tersedia.')}</span><button className="kept-btn primary small" onClick={() => { setSim({ ...sim, newVersion: false }); say(t('Reloaded to the new version.', 'Dimuat ulang ke versi baru.')) }}>{t('Reload', 'Muat ulang')}</button></div>}
        {sim.clockOff && <div role="alert" className="kept-card mb-3 flex flex-wrap items-center justify-between gap-2 p-3 text-sm" style={{ borderColor: 'var(--warn)' }}><span>{t('Your device clock differs from the server by more than 5 minutes. Dates and times may be wrong.', 'Jam perangkat berbeda lebih dari 5 menit dari server. Tanggal dan jam bisa tidak akurat.')}</span><button className="kept-btn small" onClick={() => setSim({ ...sim, clockOff: false })}>OK</button></div>}
        {alerts.length > 0 && <div role="alert" className="kept-card mb-3 p-3 text-sm" style={{ borderColor: 'var(--bad)' }}>{alerts.map(text => <p key={text} className="font-semibold" style={{ color: 'var(--bad)' }}>{text}</p>)}<button className="kept-btn small mt-2" onClick={() => setAlerts([])}>OK</button></div>}
        {page === 'home' && <Home data={data} go={go} openTx={() => setTxForm({})} hidden={hidden} setHidden={setHidden}
          coverDeficit={(posId, amount) => change(d => { d.entries.push({ id: uid(), type: 'cover', month: PREV_MONTH, from: 'surplus', to: posId, amount, date: TODAY }); d.skipped.push(`${PREV_MONTH}:${posId}`) }, t('Covered with surplus funds.', 'Ditutup dengan dana sisa.'))}
          skipDeficit={posId => change(d => { d.skipped.push(`${PREV_MONTH}:${posId}`) }, t('Not carried over.', 'Tidak dibawa.'))} />}
        {page === 'transactions' && <Transactions data={data} change={change} period={period} setPeriod={setPeriod} openTx={tx => setTxForm(tx ? { edit: tx } : {})} removeTx={removeTx} />}
        {page === 'charts' && <Charts data={data} period={period} setPeriod={setPeriod} choice={chart} setChoice={setChart} />}
        {page === 'budget' && <Budget data={data} change={change} />}
        {page === 'savings' && <Savings data={data} change={change} />}
        {page === 'catalog' && <Catalog data={data} change={change} />}
        {page === 'export' && <ExportReport data={data} />}
        {page === 'trash' && <Trash data={data} change={change} policy={policy} go={go} />}
        {page === 'conflicts' && <Conflicts data={data} conflicts={conflicts} resolve={resolve} />}
        {page === 'rejected' && <RejectedPage data={data} rejected={rejected} finish={finishRejected} />}
        {page === 'settings' && <Settings data={data} change={change} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} policy={policy} setPolicy={setPolicy} sim={sim} unresolved={unresolved} pending={pending} say={say} logout={logout} simulate={simulate}
          exportData={() => exportAll(data, { lastSync, pending, conflicts, rejected })} />}
        {page === 'help' && <Help />}
      </div>
    </main>

    <nav aria-label={t('Main', 'Utama')} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 items-center border-t px-1 md:hidden" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
      {tab('home', t('Home', 'Beranda'), 'home')}{tab('transactions', t('Activity', 'Transaksi'), 'list')}
      <button onClick={() => setTxForm({})} aria-label={t('Add transaction', 'Tambah transaksi')} className="mx-auto grid h-12 w-12 place-items-center rounded-full" style={{ background: 'var(--brand)', color: 'var(--on-brand)' }}><Icon name="plus" className="h-6 w-6" /></button>
      {tab('budget', 'Budget', 'wallet')}
      <button onClick={() => setMenuOpen(true)} className="flex flex-col items-center gap-1 py-2 text-xs font-semibold" style={{ color: 'var(--muted)' }}><Icon name="more" />{t('More', 'Lainnya')}{unresolved > 0 && ` (${unresolved})`}</button>
    </nav>
    {menuOpen && <div className="fixed inset-0 z-40 flex items-end md:hidden" style={{ background: 'var(--shade)' }} onClick={() => setMenuOpen(false)}>
      <div className="max-h-[80vh] w-full overflow-y-auto rounded-t-3xl p-4" style={{ background: 'var(--card)' }} onClick={event => event.stopPropagation()}>{pages.map(navButton)}</div>
    </div>}

    {txForm && <TxForm key={txForm.edit?.id ?? 'new'} data={data} change={change} edit={txForm.edit} initial={txForm.initial} onClose={() => setTxForm(null)} />}
    {moveDraft && <MoveForm data={data} change={change} initial={moveDraft} onClose={() => setMoveDraft(null)} />}
    {removing && <Modal title={t('Delete this transaction?', 'Hapus transaksi ini?')} note={`${removing.item} · ${money(removing.amount)}`} danger submit={t('Delete', 'Hapus')} onClose={() => setRemoving(null)} onSubmit={confirmRemove}><p className="text-sm">{t('It goes to the trash and can be restored.', 'Transaksi masuk tong sampah dan bisa dipulihkan.')}</p></Modal>}
    {toast && !menuOpen && <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-xl md:inset-x-auto md:bottom-6 md:right-6" style={{ background: 'var(--ink)', color: 'var(--bg)' }}><span>{toast.text}</span>{toast.undo && <button className="pointer-events-auto -my-2 rounded-lg px-3 py-2 underline" onClick={toast.undo}>{t('Undo', 'Urungkan')}</button>}</div>}
  </div>
}
