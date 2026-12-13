import { render, screen } from '@testing-library/react'
import App from './App'

it('renders the shell with disclaimer', () => {
  render(<App />)
  expect(screen.getByText(/rəsmi məsləhət deyil/)).toBeInTheDocument()
})
