import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/i18n'
import App from '@/App'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

it('sums two periods and counts the overlap once', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('link', { name: 'İş stajı' }))
  fireEvent.change(screen.getByLabelText('1. dövrün başlanğıcı'), { target: { value: '2020-01-15' } })
  fireEvent.change(screen.getByLabelText('1. dövrün sonu'), { target: { value: '2023-03-20' } })
  await userEvent.click(screen.getByRole('button', { name: /Dövr əlavə et/ }))
  fireEvent.change(screen.getByLabelText('2. dövrün başlanğıcı'), { target: { value: '2023-01-01' } })
  fireEvent.change(screen.getByLabelText('2. dövrün sonu'), { target: { value: '2023-04-14' } })
  expect(screen.getByTestId('seniority-headline')).toHaveTextContent('3 il 3 ay 0 gün')
  expect(screen.getByText(/üst-üstə düşür/)).toBeInTheDocument()
})
