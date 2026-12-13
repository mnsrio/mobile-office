import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('totals invoice lines with VAT and remembers the seller', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Faktura' }))
  await userEvent.type(screen.getByLabelText('Satıcı'), 'MMC Nümunə')
  await userEvent.type(screen.getByLabelText('Mal / xidmət (1)'), 'Konsultasiya')
  await userEvent.clear(screen.getByLabelText('Miqdar (1)'))
  await userEvent.type(screen.getByLabelText('Miqdar (1)'), '2')
  await userEvent.type(screen.getByLabelText('Qiymət, ₼ (1)'), '50')
  expect(screen.getByTestId('invoice-total')).toHaveTextContent('118,00 ₼')
  await userEvent.click(screen.getByRole('button', { name: 'Sətir əlavə et' }))
  await userEvent.type(screen.getByLabelText('Mal / xidmət (2)'), 'Yol xərci')
  await userEvent.type(screen.getByLabelText('Qiymət, ₼ (2)'), '10')
  expect(screen.getByTestId('invoice-total')).toHaveTextContent('129,80 ₼')
  await userEvent.click(screen.getByRole('checkbox', { name: /ƏDV ödəyicisiyəm/ }))
  expect(screen.getByTestId('invoice-total')).toHaveTextContent('110,00 ₼')
  expect(screen.getByText('Sözlə: Yüz on manat 00 qəpik')).toBeInTheDocument()
  expect(localStorage.getItem('mobil-office:invoice-seller')).toBe('MMC Nümunə')
})
