import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

const SponsorsPage = lazy(() => import('#/pages/SponsorsPage'))

export const Route = createFileRoute('/sponsors')({
  component: () => (
    <Suspense fallback={<p className="pn-muted">Loading…</p>}>
      <SponsorsPage />
    </Suspense>
  ),
})
