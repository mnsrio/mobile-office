import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'
import rates from '../../../public/rates.json'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ({ ...rates, rates: rates.rates.map((r) => (r.code === 'USD' ? { ...r, value: '1.7' } : r)) }) }))
})
afterEach(() => vi.unstubAllGlobals())

it('converts dollars to manat with the CBAR rate', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Məzənnə' }))
  await userEvent.type(await screen.findByLabelText('Məbləğ'), '100')
  expect(screen.getByTestId('currency-headline')).toHaveTextContent('170,00 AZN')
  expect(screen.getByText('1 USD = 1,7000 AZN')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Valyutaları dəyiş' }))
  expect(screen.getByTestId('currency-headline')).toHaveTextContent('58,82 USD')
})
