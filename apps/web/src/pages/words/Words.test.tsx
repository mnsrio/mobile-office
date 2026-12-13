import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('writes an amount in Azerbaijani and Russian words', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'Məbləğ sözlə' }))
  await userEvent.type(screen.getByLabelText('Məbləğ, ₼'), '1 076,46')
  expect(screen.getByTestId('words-az')).toHaveTextContent('Min yetmiş altı manat 46 qəpik')
  expect(screen.getByTestId('words-ru')).toHaveTextContent('Одна тысяча семьдесят шесть манатов 46 гяпиков')
})
