import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('computes vacation pay from the monthly salary', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Məzuniyyət haqqı' }))
  await userEvent.type(screen.getByLabelText(/Orta aylıq maaş/), '1500')
  expect(screen.getByTestId('vacation-headline')).toHaveTextContent('1 036,18 ₼')
})

it('detailed mode shows the end date and entitlement', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: 'Ətraflı' }))
  await userEvent.click(screen.getByRole('link', { name: 'Məzuniyyət haqqı' }))
  await userEvent.type(screen.getByLabelText(/Orta aylıq maaş/), '1500')
  await userEvent.type(screen.getByLabelText('Başlama tarixi'), '2026-03-16')
  await userEvent.type(screen.getByLabelText(/Əmək stajı/), '6')
  expect(screen.getByText(/10\.04\.2026/)).toBeInTheDocument()
  expect(screen.getByText(/21 \+ 2 = 23 gün/)).toBeInTheDocument()
})
