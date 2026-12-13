import { calculatePayroll } from '@mobil-office/core'
import { render, screen } from '@testing-library/react'
import '@/i18n'
import { ResultView } from './ResultView'

it('shows the leftover difference when the net target is not hit exactly', () => {
  const result = calculatePayroll({ date: '2026-06-15', sector: 'private', baseSalary: 150000 })
  render(<ResultView result={result} mode="simple" direction="net" diff={3} baseSalary={150000} />)
  expect(screen.getByText('Yuvarlaqlaşdırma üzündən net hədəfdən 0,03 ₼ çox çıxır.')).toBeInTheDocument()
})
