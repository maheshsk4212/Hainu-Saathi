import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Layout } from './Layout'
import { TodayPage } from '../features/today/TodayPage'
import { HerdPage } from '../features/herd/HerdPage'
import { ToolsPage } from '../features/tools/ToolsPage'
import { LearnPage } from '../features/learn/LearnPage'
import { HelpPage } from '../features/help/HelpPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { useText } from '../lib/i18n'
import { buttonClass } from '../components/Button'

function NotFound() {
  const { t } = useText()
  return (
    <div className="py-10 text-center">
      <p className="mb-4 text-title font-bold">{t('common.notFound')}</p>
      <Link to="/" className={buttonClass('primary')}>
        {t('common.goToday')}
      </Link>
    </div>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TodayPage />} />
        <Route path="herd" element={<HerdPage />} />
        <Route path="tools" element={<ToolsPage />} />
        <Route path="learn" element={<LearnPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
