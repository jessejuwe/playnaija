import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/perf')({
  component: () => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <h1 className="pn-title">Perf & soft-launch</h1>
      <ul className="pn-muted">
        <li>CSS tokens + light SVG for snooker — no heavy 3D.</li>
        <li>Card motions use CSS keyframes; respect prefers-reduced-motion.</li>
        <li>Sound off by default; toggle always in header.</li>
        <li>PWA: manifest + shell service worker (`/sw.js`).</li>
        <li>Skip link + :focus-visible gold outlines for a11y baseline.</li>
        <li>Mobile-first layout; sticky nav; portrait PWA.</li>
      </ul>
      <p className="pn-muted">
        Phone check: open https://playnaija.vercel.app/ → Add to Home Screen → play Free Play /
        lobby with a bot.
      </p>
    </div>
  ),
})
