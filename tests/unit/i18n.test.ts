import en from '@/i18n/locales/en.json'
import id from '@/i18n/locales/id.json'

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v !== null && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  )
}

// FR-038: setiap teks harus ada di kedua bahasa.
describe('berkas terjemahan', () => {
  it('en dan id memiliki kunci yang sama', () => {
    expect(keys(id).sort()).toEqual(keys(en).sort())
  })

  it('tidak ada teks kosong', () => {
    for (const locale of [en, id]) {
      for (const key of keys(locale)) {
        const value = key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], locale)
        expect(value, key).toBeTypeOf('string')
        expect((value as string).trim(), key).not.toBe('')
      }
    }
  })
})
