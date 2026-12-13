import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '../i18n'
import { PrefsProvider } from '../state/prefs'
import { Layout } from './Layout'

beforeEach(() => localStorage.clear())

it('shows the disclaimer and switches language', async () => {
  render(<PrefsProvider><Layout><p>x</p></Layout></PrefsProvider>)
  expect(screen.getByText(/rəsmi məsləhət deyil/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'RU' }))
  expect(screen.getByText(/не являются официальной консультацией/)).toBeInTheDocument()
})
