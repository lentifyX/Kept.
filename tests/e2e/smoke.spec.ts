import { expect, test } from '@playwright/test'

test('aplikasi terbuka di halaman depan dengan tautan masuk dan daftar', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Kept')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Log in', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Create account' })).toBeVisible()
})
