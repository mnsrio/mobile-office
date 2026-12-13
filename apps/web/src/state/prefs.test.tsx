import { act, render, screen } from '@testing-library/react'
import { PrefsProvider, usePrefs } from './prefs'

function Probe() {
  const { mode, lang, setMode } = usePrefs()
  return <button onClick={() => setMode('detailed')}>{`${mode}-${lang}`}</button>
}

beforeEach(() => localStorage.clear())

it('defaults to simple/az and persists mode across reloads', () => {
  const { unmount } = render(<PrefsProvider><Probe /></PrefsProvider>)
  expect(screen.getByRole('button')).toHaveTextContent('simple-az')
  act(() => screen.getByRole('button').click())
  unmount()
  render(<PrefsProvider><Probe /></PrefsProvider>)
  expect(screen.getByRole('button')).toHaveTextContent('detailed-az')
})

it('ignores corrupted stored prefs', () => {
  localStorage.setItem('mo.prefs', '{bad')
  render(<PrefsProvider><Probe /></PrefsProvider>)
  expect(screen.getByRole('button')).toHaveTextContent('simple-az')
})
