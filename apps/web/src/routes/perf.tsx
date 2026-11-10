import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/perf')({
  component: () => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <h1 className="pn-title">Perf budget</h1>
      <ul className="pn-muted">
        <li>CSS tokens + light SVG for snooker — no heavy 3D.</li>
        <li>Card motions use CSS keyframes; respect prefers-reduced-motion.</li>
        <li>Sound off by default; toggle in header.</li>
        <li>PWA shell caches app shell via Vite build assets.</li>
      </ul>
    </div>
  ),
})
