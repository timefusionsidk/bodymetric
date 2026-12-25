import { Link } from 'react-router-dom'

const tools = [
  { id: 'audiolift', name: 'AudioLift', job: 'Audio from video', href: 'https://audiolift.timefusionsidk.com' },
  { id: 'clipturn', name: 'ClipTurn', job: 'Quick video edits', href: 'https://clipturn.timefusionsidk.com' },
  { id: 'clearcut', name: 'ClearCut', job: 'Background removal', href: 'https://clearcut.timefusionsidk.com' },
  { id: 'tempo', name: 'Tempo', job: 'Timer and stopwatch', href: 'https://tempo.timefusionsidk.com' },
  { id: 'vectormint', name: 'VectorMint', job: 'Image to SVG', href: 'https://vectormint-wheat.vercel.app' },
]

export default function Footer() {
  return (
    <>
      <section className="company">
        <h2>Small tasks. Sorted.</h2>
        <p>
          BodyMetric is made by Timefusionsidk. We build software for other people, make products of our own, and
          work on electronics, robotics and research.
        </p>
        <a className="button" href="https://timefusionsidk.com">Visit Timefusionsidk</a>
      </section>
      <nav className="tools" aria-label="More free tools">
        {tools.map((t) => (
          <a key={t.id} data-tool={t.id} href={t.href}>
            <strong>{t.name}</strong>
            <span>{t.job}</span>
          </a>
        ))}
      </nav>
      <footer>
        <p>General information only, not medical advice. Your height, weight and age never leave this browser.</p>
        <nav aria-label="Footer">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </footer>
    </>
  )
}
