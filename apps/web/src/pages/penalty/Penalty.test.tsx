import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('computes late payment interest', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Vergi cərimələri' }))
  await userEvent.type(screen.getByLabelText(/Vaxtında ödənilməmiş/), '1000')
  fireEvent.change(screen.getByLabelText(/son ödəmə günü/), { target: { value: '2026-03-20' } })
  fireEvent.change(screen.getByLabelText(/Ödəmə tarixi/), { target: { value: '2026-04-19' } })
  expect(screen.getByTestId('penalty-headline')).toHaveTextContent('30,00 ₼')
  expect(screen.getByText(/30 gün/)).toBeInTheDocument()
})
