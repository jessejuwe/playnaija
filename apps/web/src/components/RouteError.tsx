import { Link } from '@tanstack/react-router'

/** Keeps shell usable when a route throws — avoids a naked “Something went wrong”. */
export function RouteError({
  error,
  reset,
}: {
  error: unknown
  reset?: () => void
}) {
  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : 'Unexpected error'

  return (
    <div className="pn-panel" role="alert" style={{ display: 'grid', gap: '0.75rem' }}>
      <strong className="pn-title" style={{ fontSize: '1.2rem' }}>
        That page stumbled
      </strong>
      <p className="pn-muted" style={{ margin: 0 }}>
        {message}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {reset && (
          <button type="button" className="pn-btn" onClick={reset}>
            Try again
          </button>
        )}
        <Link to="/" className="pn-btn pn-btn-secondary">
          Home
        </Link>
        <Link to="/hub" className="pn-btn pn-btn-ghost">
          Game Hub
        </Link>
      </div>
    </div>
  )
}
