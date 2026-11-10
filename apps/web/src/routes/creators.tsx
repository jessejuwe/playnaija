import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

const CreatorsPage = lazy(() => import('#/pages/CreatorsPage'))

export const Route = createFileRoute('/creators')({
  component: () => (
    <Suspense fallback={<p className="pn-muted">Loading…</p>}>
      <CreatorsPage />
    </Suspense>
  ),
})
