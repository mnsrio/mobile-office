import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('computes 2% simplified tax', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Sadələşdirilmiş vergi' }))
  await userEvent.type(screen.getByLabelText(/Ümumi hasilat/), '25000')
  expect(screen.getByTestId('simplified-headline')).toHaveTextContent('500,00 ₼')
  expect(screen.getByText(/2% × 25 000,00 ₼/)).toBeInTheDocument()
})
