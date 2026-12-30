import { Theme } from '@astryxdesign/core/theme'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { LinkProvider } from '@astryxdesign/core/Link'
import { themes, defaultThemeSlug } from './astryx-themes'
import { SiteShell } from './components/SiteShell'
import { useTheme } from './hooks/useTheme'
import { AppLink, RouterProvider, useRouter } from './lib/router'
import { DlPage } from './pages/DlPage'
import { HomePage } from './pages/HomePage'
import { MlpPage } from './pages/MlpPage'
import { NotFoundPage } from './pages/NotFoundPage'

function RoutedPage() {
  const { pathname } = useRouter()
  if (pathname === '/') return <HomePage />
  if (pathname === '/mlp') return <MlpPage />
  if (pathname === '/dl-genai') return <DlPage />
  return <NotFoundPage />
}

export default function App() {
  const { theme, toggle } = useTheme()
  return (
    <Theme theme={themes[defaultThemeSlug]} mode={theme}>
      <LayerProvider>
        <RouterProvider>
          <LinkProvider component={AppLink}>
            <SiteShell theme={theme} toggleTheme={toggle}>
              <RoutedPage />
            </SiteShell>
          </LinkProvider>
        </RouterProvider>
      </LayerProvider>
    </Theme>
  )
}
