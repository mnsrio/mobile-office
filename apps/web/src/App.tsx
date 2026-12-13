import './i18n'
import { Layout } from '@/components/Layout'
import { PrefsProvider } from '@/state/prefs'

export default function App() {
  return (
    <PrefsProvider>
      <Layout>{null}</Layout>
    </PrefsProvider>
  )
}
