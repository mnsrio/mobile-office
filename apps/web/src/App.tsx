import './i18n'
import { Layout } from '@/components/Layout'
import { Payroll } from '@/pages/payroll/Payroll'
import { PrefsProvider } from '@/state/prefs'

export default function App() {
  return (
    <PrefsProvider>
      <Layout><Payroll /></Layout>
    </PrefsProvider>
  )
}
