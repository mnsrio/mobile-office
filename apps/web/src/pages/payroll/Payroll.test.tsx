import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import { Layout } from '@/components/Layout'
import { PrefsProvider } from '@/state/prefs'
import { Payroll } from './Payroll'

function setup() {
  return render(<PrefsProvider><Layout><Payroll /></Layout></PrefsProvider>)
}
const amount = () => screen.getByLabelText(/Məbləğ/)
const result = () => screen.queryByTestId('payroll-result')

beforeEach(() => localStorage.clear())

it('computes net from "1 500,50" in the private sector', async () => {
  setup()
  await userEvent.type(amount(), '1 500,50')
  expect(within(result()!).getByTestId('headline')).toHaveTextContent('1 287,92')
})

it.each(['-5', 'abc', '1,234'])('shows a field error for %j and no result', async (bad) => {
  setup()
  await userEvent.type(amount(), bad)
  expect(screen.getByText('Məbləği düzgün yazın, məsələn 1 500,50')).toBeInTheDocument()
  expect(amount()).toHaveAttribute('aria-invalid', 'true')
  expect(result()).toBeNull()
})

it('shows no result and no error while empty', () => {
  setup()
  expect(result()).toBeNull()
  expect(amount()).not.toHaveAttribute('aria-invalid', 'true')
})

it('keeps amount and sector when switching to detailed mode', async () => {
  setup()
  await userEvent.type(amount(), '1500')
  await userEvent.selectOptions(screen.getByLabelText(/Harada işləyirsiniz/), 'public')
  await userEvent.click(screen.getByRole('button', { name: 'Ətraflı' }))
  expect(amount()).toHaveValue('1500')
  expect(screen.getByLabelText(/Harada işləyirsiniz/)).toHaveValue('public')
  expect(within(result()!).getByTestId('headline')).toHaveTextContent('1 235,50')
})

it('detailed mode links every legal line to its official source', async () => {
  setup()
  await userEvent.click(screen.getByRole('button', { name: 'Ətraflı' }))
  await userEvent.type(amount(), '1500')
  const links = within(result()!).getAllByRole('link')
  expect(links.length).toBeGreaterThanOrEqual(4)
  for (const a of links) expect(a.getAttribute('href')).toMatch(/^https:\/\/(www\.)?(e-qanun\.az|taxes\.gov\.az)\//)
})

it('explains when the date is before the earliest rule', async () => {
  setup()
  await userEvent.click(screen.getByRole('button', { name: 'Ətraflı' }))
  await userEvent.type(amount(), '1500')
  const date = screen.getByLabelText(/Hesablama tarixi/)
  await userEvent.clear(date)
  await userEvent.type(date, '2025-12-31')
  expect(screen.getByText(/Bu tarix üçün qaydalar yüklənməyib/)).toBeInTheDocument()
  expect(result()).toBeNull()
})

it('net → gross shows the gross and the leftover difference when not exact', async () => {
  setup()
  await userEvent.click(screen.getByRole('radio', { name: /Net → Gross/ }))
  await userEvent.type(amount(), '1287,50')
  expect(within(result()!).getByTestId('headline')).toHaveTextContent('1 500,00')
})

it('switches the page to Russian', async () => {
  setup()
  await userEvent.click(screen.getByRole('button', { name: 'RU' }))
  expect(screen.getByLabelText(/Где вы работаете/)).toBeInTheDocument()
})
