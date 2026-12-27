import { render, screen } from '@testing-library/react'
import { App } from './App'

describe('App', () => {
  it('menampilkan nama aplikasi', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Kept' })).toBeInTheDocument()
  })
})
