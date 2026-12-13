import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('computes redundancy severance with notice period', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'İşdən çıxma' }))
  await userEvent.type(screen.getByLabelText(/Orta aylıq/), '1500')
  await userEvent.type(screen.getByLabelText(/əmək stajı/), '6')
  expect(screen.getByTestId('severance-headline')).toHaveTextContent('2 550,00 ₼')
  expect(screen.getByText(/orta aylıq × 1,7/)).toBeInTheDocument()
  expect(screen.getByText(/ən azı 6 təqvim həftəsi/)).toBeInTheDocument()
})
