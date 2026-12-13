import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('computes the sick benefit and splits it between employer and fund', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Xəstəlik vərəqəsi' }))
  await userEvent.type(screen.getByLabelText(/Aylıq qazanc/), '1500')
  await userEvent.clear(screen.getByLabelText('Xəstəliyin ilk günü'))
  await userEvent.type(screen.getByLabelText('Xəstəliyin ilk günü'), '2026-06-10')
  await userEvent.type(screen.getByLabelText(/Xəstəlik günləri/), '20')
  // 18000 / 365 × 20 = 986,30; ilk 14 gün 690,41 işəgötürən, 295,89 DSMF
  expect(screen.getByTestId('sick-headline')).toHaveTextContent('986,30 ₼')
  expect(screen.getByText('690,41 ₼')).toBeInTheDocument()
  expect(screen.getByText('295,89 ₼')).toBeInTheDocument()
})
