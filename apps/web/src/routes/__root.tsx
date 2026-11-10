import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import Footer from '../components/Footer'
import Header from '../components/Header'
import { I18nProvider } from '../lib/i18n'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: 'PlayNaija — Nigerian game hub' },
      { name: 'theme-color', content: '#14123A' },
      { name: 'description', content: 'PlayNaija — Whot-style cards, Estate Run, Ayo, and Snooker with Lagos After Dark energy.' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'icon', href: '/favicon.svg' },
      { rel: 'apple-touch-icon', href: '/icon-192.png' },
    ],
  }),
  component: RootComponent,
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
  return (
    <I18nProvider>
      <div className="pn-shell">
        <Header />
        <main className="pn-main">
          <Outlet />
        </main>
        <Footer />
      </div>
    </I18nProvider>
  )
}
