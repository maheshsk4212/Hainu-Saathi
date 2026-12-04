import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Layout } from './Layout'
import { TodayPage } from '../features/today/TodayPage'
import { HerdPage } from '../features/herd/HerdPage'
import { AnimalPage } from '../features/herd/AnimalPage'
import { AnimalFormPage } from '../features/herd/AnimalFormPage'
import { LogEventPage } from '../features/herd/LogEventPage'
import { ToolsPage } from '../features/tools/ToolsPage'
import { LearnPage } from '../features/learn/LearnPage'
import { HelpPage } from '../features/help/HelpPage'
import { ContactsPage } from '../features/help/ContactsPage'
import { RemediesPage } from '../features/help/RemediesPage'
import { RemedyDetailPage } from '../features/help/RemedyDetailPage'
import { SymptomCheckerPage } from '../features/help/SymptomCheckerPage'
import { DiseasePage } from '../features/help/DiseasePage'
import { VaccinesPage } from '../features/help/VaccinesPage'
import { InstallPage } from '../features/help/InstallPage'
import { ToolPage } from '../features/tools/ToolPage'
import { LearnSectionPage } from '../features/learn/LearnSectionPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { FieldNotesPage } from '../features/settings/FieldNotesPage'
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
        <Route path="herd/new" element={<AnimalFormPage />} />
        <Route path="herd/log/:type" element={<LogEventPage />} />
        <Route path="herd/:id" element={<AnimalPage />} />
        <Route path="herd/:id/edit" element={<AnimalFormPage />} />
        <Route path="tools" element={<ToolsPage />} />
        <Route path="tools/:id" element={<ToolPage />} />
        <Route path="learn" element={<LearnPage />} />
        <Route path="learn/:id" element={<LearnSectionPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="help/symptoms" element={<SymptomCheckerPage />} />
        <Route path="help/diseases/:id" element={<DiseasePage />} />
        <Route path="help/remedies" element={<RemediesPage />} />
        <Route path="help/remedies/:id" element={<RemedyDetailPage />} />
        <Route path="help/vaccines" element={<VaccinesPage />} />
        <Route path="help/contacts" element={<ContactsPage />} />
        <Route path="help/install" element={<InstallPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="settings/notes" element={<FieldNotesPage />} />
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
