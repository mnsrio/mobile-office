import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('fills the leave order with computed dates', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Sənədlər' }))
  await userEvent.selectOptions(screen.getByLabelText('Sənəd'), 'leave-order')
  await userEvent.type(screen.getByLabelText('İşçinin adı, atasının adı, soyadı'), 'Əliyeva Aynur')
  fireEvent.change(screen.getByLabelText('Başlanğıc tarixi'), { target: { value: '2026-03-02' } })
  await userEvent.type(screen.getByLabelText(/^Müddəti/), '21')
  const preview = screen.getByTestId('doc-preview')
  expect(preview).toHaveTextContent('Müddəti: 21 təqvim günü')
  expect(preview).toHaveTextContent('Qurtarır: 28.03.2026 (daxil olmaqla)')
  expect(preview).toHaveTextContent('İşə başlamalıdır: 31.03.2026')
})

it('applies a dismissal preset', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Sənədlər' }))
  await userEvent.selectOptions(screen.getByLabelText('Sənəd'), 'dismissal-order')
  await userEvent.selectOptions(screen.getByLabelText('Hazır əsas'), 'redundancy')
  expect(screen.getByTestId('doc-preview')).toHaveTextContent('Məcəlləsinin 70-ci maddəsinin «b» bəndini və 71-ci və 77-ci maddələrini rəhbər tutaraq')
})

it('lists e-system lines for the dismissal order and copies one', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Sənədlər' }))
  await userEvent.selectOptions(screen.getByLabelText('Sənəd'), 'dismissal-order')
  await userEvent.type(screen.getByLabelText('İşçinin FİN-i (elektron sistem üçün)'), '5ABCD12')
  await userEvent.click(screen.getByRole('button', { name: 'Kopyala: İşçinin FİN-i' }))
  expect(writeText).toHaveBeenCalledWith('5ABCD12')
  expect(screen.getByRole('button', { name: 'Kopyala: İşçinin FİN-i' })).toHaveTextContent('Kopyalandı')
})
