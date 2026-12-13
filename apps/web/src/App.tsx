import './i18n'
import { useEffect, useState } from 'react'
import { Layout } from '@/components/Layout'
import { Calendar } from '@/pages/calendar/Calendar'
import { Currency } from '@/pages/currency/Currency'
import { Invoice } from '@/pages/invoice/Invoice'
import { Words } from '@/pages/words/Words'
import { Payroll } from '@/pages/payroll/Payroll'
import { Penalty } from '@/pages/penalty/Penalty'
import { Seniority } from '@/pages/seniority/Seniority'
import { Severance } from '@/pages/severance/Severance'
import { Templates } from '@/pages/templates/Templates'
import { Sick } from '@/pages/sick/Sick'
import { Simplified } from '@/pages/simplified/Simplified'
import { Vacation } from '@/pages/vacation/Vacation'
import { Vat } from '@/pages/vat/Vat'
import { PrefsProvider } from '@/state/prefs'

const pages = { payroll: Payroll, vacation: Vacation, sick: Sick, severance: Severance, seniority: Seniority, templates: Templates, calendar: Calendar, vat: Vat, simplified: Simplified, penalty: Penalty, currency: Currency, invoice: Invoice, words: Words }
export type PageId = keyof typeof pages
const fromHash = (): PageId => (window.location.hash.slice(2) in pages ? (window.location.hash.slice(2) as PageId) : 'payroll')

export default function App() {
  const [page, setPage] = useState(fromHash)
  useEffect(() => {
    const on = () => setPage(fromHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const Page = pages[page]
  return (
    <PrefsProvider>
      <Layout page={page}><Page /></Layout>
    </PrefsProvider>
  )
}
