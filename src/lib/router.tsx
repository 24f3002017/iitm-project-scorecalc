import {
  createContext, forwardRef, useContext, useEffect, useMemo, useState, type AnchorHTMLAttributes, type ReactNode,
} from 'react'

type LocationState = { pathname: string; search: string; hash: string }
type RouterValue = LocationState & { navigate: (to: string) => void }

const RouterContext = createContext<RouterValue | null>(null)

export function normalizePath(path: string) {
  if (!path || path === '/') return '/'
  const trimmed = path.replace(/\/+$/, '')
  return trimmed || '/'
}

function readLocation(): LocationState {
  return {
    pathname: normalizePath(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  }
}

function scrollToHash(hash: string, behavior: ScrollBehavior = 'smooth') {
  if (!hash) return
  const id = decodeURIComponent(hash.slice(1))
  document.getElementById(id)?.scrollIntoView({ behavior })
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationState>(() => readLocation())

  useEffect(() => {
    const onPopState = () => setLocation(readLocation())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (location.hash) window.requestAnimationFrame(() => scrollToHash(location.hash, 'auto'))
    // Only align the initial deep link; later navigation scrolls explicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const value = useMemo<RouterValue>(() => ({
    ...location,
    navigate: (to) => {
      const url = new URL(to, window.location.origin)
      if (url.origin !== window.location.origin) {
        window.location.assign(url.toString())
        return
      }
      const next = `${url.pathname}${url.search}${url.hash}`
      const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
      if (next !== current) window.history.pushState({}, '', next)
      const nextLocation = { pathname: normalizePath(url.pathname), search: url.search, hash: url.hash }
      setLocation(nextLocation)
      if (url.hash) window.requestAnimationFrame(() => scrollToHash(url.hash))
      else window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  }), [location])

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter() {
  const context = useContext(RouterContext)
  if (!context) throw new Error('useRouter must be used inside RouterProvider')
  return context
}

type AnchorProps = AnchorHTMLAttributes<HTMLAnchorElement>

export const AppLink = forwardRef<HTMLAnchorElement, AnchorProps>(function AppLink(
  { href = '/', onClick, children, ...rest },
  ref,
) {
  const router = useRouter()
  const isInternal = href.startsWith('/') && !href.startsWith('//')
  const isHash = href.startsWith('#')
  return (
    <a
      ref={ref}
      href={href}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !isInternal || isHash) return
        if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return
        if (rest.target === '_blank' || rest.download) return
        event.preventDefault()
        router.navigate(href)
      }}
      {...rest}
    >
      {children}
    </a>
  )
})
