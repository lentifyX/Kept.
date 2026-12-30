import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

export default tseslint.config(
  { ignores: ['dist', 'dev-dist', 'coverage', 'playwright-report', 'test-results', 'prototype', 'supabase'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  {
    // Lapisan domain harus TypeScript murni tanpa UI atau jaringan (Lampiran E.3).
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['react', 'react-*', 'react/*'], message: 'Domain tidak boleh bergantung pada UI.' },
            {
              group: ['@supabase/*', '@powersync/*', '@journeyapps/*'],
              message: 'Domain tidak boleh bergantung pada jaringan atau penyimpanan.',
            },
            {
              group: ['@/ui/*', '@/data/*', '@/services/*'],
              message: 'Domain tidak boleh mengimpor lapisan lain.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['*.config.{js,ts}', 'scripts/**', 'tests/e2e/**', 'tests/integration/**'],
    languageOptions: { globals: { ...globals.node } },
  },
  prettier,
)
