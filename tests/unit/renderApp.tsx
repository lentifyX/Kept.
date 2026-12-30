import { act, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AppProviders } from '@/ui/App'
import { routes } from '@/ui/routes'
import { FakeAuth, FakeLocalDatabase } from './fakes'

/** Menunggu sesi awal selesai dibaca, karena halaman baru tampil setelahnya. */
export async function renderApp(
  path = '/',
  { auth = new FakeAuth(), db = new FakeLocalDatabase() }: { auth?: FakeAuth; db?: FakeLocalDatabase } = {},
) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  await act(async () => {
    render(
      <AppProviders auth={auth} db={db}>
        <RouterProvider router={router} />
      </AppProviders>,
    )
  })
  return { auth, db, router, user: userEvent.setup() }
}
