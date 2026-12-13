import { createContext, type ReactNode, useContext, useEffect, useState } from 'react'
import i18n from '../i18n'

export type Lang = 'az' | 'ru'
export type Mode = 'simple' | 'detailed'
interface Prefs { lang: Lang; mode: Mode }
interface PrefsApi extends Prefs { setLang: (l: Lang) => void; setMode: (m: Mode) => void }

const KEY = 'mo.prefs'
const DEFAULTS: Prefs = { lang: 'az', mode: 'simple' }

function read(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Prefs>
    return {
      lang: p.lang === 'ru' ? 'ru' : 'az',
      mode: p.mode === 'detailed' ? 'detailed' : 'simple',
    }
  } catch {
    return DEFAULTS
  }
}

const Ctx = createContext<PrefsApi | null>(null)

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(read)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(prefs))
    void i18n.changeLanguage(prefs.lang)
    document.documentElement.lang = prefs.lang
  }, [prefs])
  const api: PrefsApi = {
    ...prefs,
    setLang: (lang) => setPrefs((p) => ({ ...p, lang })),
    setMode: (mode) => setPrefs((p) => ({ ...p, mode })),
  }
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function usePrefs(): PrefsApi {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePrefs must be used inside PrefsProvider')
  return v
}
