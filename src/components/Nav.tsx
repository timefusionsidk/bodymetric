import { useState } from 'react'
import { Link } from 'react-router-dom'
import { T_PATH } from '../lib/look'
import { setMuted, sound } from '../lib/sound'

export default function Nav() {
  const [on, setOn] = useState(true)
  function toggle() {
    setMuted(on)
    setOn(!on)
    sound.tap()
  }
  return (
    <header>
      <a className="brand" href="https://timefusionsidk.com">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect width="48" height="48" rx="13" />
          <path d={T_PATH} />
        </svg>
        timefusionsidk
      </a>
      <nav aria-label="Primary">
        <Link to="/">Calculator</Link>
        <Link to="/#how-it-works">How it works</Link>
        <Link to="/#faq">Questions</Link>
        <a href="https://timefusionsidk.com/tools">Free tools</a>
        <button type="button" aria-pressed={on} onClick={toggle}>
          {on ? 'Sound on' : 'Sound off'}
        </button>
      </nav>
    </header>
  )
}
