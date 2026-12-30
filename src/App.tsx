import { Theme } from '@astryxdesign/core/theme'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { LinkProvider } from '@astryxdesign/core/Link'
import './astryx-themes'
import { scoreTheme } from './score-theme'
import { dlScoreTheme } from './dl-score-theme'
import { SiteShell } from './components/SiteShell'
import { useTheme } from './hooks/useTheme'
import { AppLink, RouterProvider, useRouter } from './lib/router'
import { DlPage } from './pages/DlPage'
import { HomePage } from './pages/HomePage'
import { MlpPage } from './pages/MlpPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { TermsPage } from './pages/TermsPage'

function RoutedPage() {
  const { pathname } = useRouter()
  if (pathname === '/') return <HomePage />
  if (pathname === '/mlp') return <MlpPage />
  if (pathname === '/dl-genai') return <DlPage />
  if (pathname === '/privacy') return <PrivacyPage />
  if (pathname === '/terms') return <TermsPage />
  return <NotFoundPage />
}

function ThemedApp() {
  const { pathname } = useRouter()
  const { theme, toggle } = useTheme()
  return (
    <Theme theme={pathname === '/dl-genai' ? dlScoreTheme : scoreTheme} mode={theme}>
      <LayerProvider>
        <LinkProvider component={AppLink}>
          <SiteShell theme={theme} toggleTheme={toggle}>
            <RoutedPage />
          </SiteShell>
        </LinkProvider>
      </LayerProvider>
    </Theme>
  )
}

export default function App() {
  return <RouterProvider><ThemedApp /></RouterProvider>
}
