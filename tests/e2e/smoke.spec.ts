import { expect, test } from '@playwright/test'

test('aplikasi terbuka dan menampilkan nama', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Kept')
  await expect(page.getByRole('heading', { name: 'Kept' })).toBeVisible()
})
