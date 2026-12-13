import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '@/App'

beforeEach(() => localStorage.clear())

it('saves a calculation to history and clears it after confirmation', async () => {
  render(<App />)
  await userEvent.type(screen.getByLabelText(/Məbləğ/), '1500')
  await userEvent.click(screen.getByRole('button', { name: 'Tarixçəyə saxla' }))
  const history = screen.getByRole('region', { name: 'Tarixçə' })
  expect(within(history).getByText(/1 500,00 ₼ → 1 287,50 ₼/)).toBeInTheDocument()

  vi.spyOn(window, 'confirm').mockReturnValueOnce(false)
  await userEvent.click(within(history).getByRole('button', { name: 'Tarixçəni sil' }))
  expect(within(history).getByText(/1 287,50/)).toBeInTheDocument()

  vi.spyOn(window, 'confirm').mockReturnValueOnce(true)
  await userEvent.click(within(history).getByRole('button', { name: 'Tarixçəni sil' }))
  expect(screen.queryByRole('region', { name: 'Tarixçə' })).toBeNull()
})

it('offers Excel export only in detailed mode', async () => {
  render(<App />)
  await userEvent.type(screen.getByLabelText(/Məbləğ/), '1500')
  expect(screen.getByRole('button', { name: 'PDF' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Excel' })).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Ətraflı' }))
  expect(screen.getByRole('button', { name: 'Excel' })).toBeInTheDocument()
})
