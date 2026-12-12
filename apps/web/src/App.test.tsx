import { render, screen } from '@testing-library/react'
import App from './App'

it('renders with core loaded', () => {
  render(<App />)
  expect(screen.getByText(/core 0\.0\.0/)).toBeInTheDocument()
})
