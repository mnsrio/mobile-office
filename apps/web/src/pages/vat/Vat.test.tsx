import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('adds 18% VAT to a net amount', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'ƏDV' }))
  await userEvent.type(screen.getByLabelText(/ƏDV-siz/), '1000')
  expect(screen.getByTestId('vat-headline')).toHaveTextContent('180,00 ₼')
  expect(screen.getByText('1 180,00 ₼')).toBeInTheDocument()
})
