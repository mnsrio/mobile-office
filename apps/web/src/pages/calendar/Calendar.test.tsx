import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('navigates to the calendar and shows the official month norm', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'İstehsalat təqvimi' }))
  await userEvent.selectOptions(screen.getByLabelText('İl'), '2026')
  await userEvent.selectOptions(screen.getByLabelText('Ay'), 'Mart')
  expect(screen.getByTestId('cal-summary')).toHaveTextContent('İş günləri: 14')
  expect(screen.getByTestId('cal-summary')).toHaveTextContent('İş vaxtı norması: 111 saat')
  expect(screen.getAllByText('Novruz bayramı, Ramazan bayramı')).toHaveLength(2)
  expect(screen.getByRole('link', { name: /Mənbə/ })).toHaveAttribute('href', expect.stringContaining('sosial.gov.az'))
})

it('payroll stays the default page', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Əmək haqqı kalkulyatoru' })).toBeInTheDocument()
})
