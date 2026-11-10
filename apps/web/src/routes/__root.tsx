import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import AppHeader from '../components/AppHeader'
import { CoachGate, HowToProvider } from '../components/HowToSheet'
import Footer from '../components/Footer'
import { RouteError } from '../components/RouteError'
import { I18nProvider } from '../lib/i18n'
import { registerServiceWorker } from '../lib/pwa'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: 'PlayNaija — Nigerian game hub' },
      { name: 'theme-color', content: '#0E0D1C' },
      {
        name: 'description',
        content:
          'PlayNaija — Whot-style cards, Estate Run, Ayo, and Snooker with Lagos After Dark energy.',
      },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'icon', href: '/favicon.svg' },
      { rel: 'apple-touch-icon', href: '/icon-192.png' },
    ],
  }),
  component: RootComponent,
  errorComponent: RouteError,
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="pn-grain">
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootComponent() {
  useEffect(() => {
    registerServiceWorker()
  }, [])

  return (
    <I18nProvider>
      <HowToProvider>
        <CoachGate>
          <a className="pn-skip" href="#main">
            Skip to content
          </a>
          <div className="pn-shell">
            <AppHeader />
            <main id="main" className="pn-main" tabIndex={-1}>
              <Outlet />
            </main>
            <Footer />
          </div>
        </CoachGate>
      </HowToProvider>
    </I18nProvider>
  )
}
