import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page">
      <div>
      <h1>Off the mat</h1>
      <p>This page doesn't exist.</p>
      <Link
        to="/"
        className="button"
      >
        Back to BodyMetric
      </Link>
      </div>
    </div>
  )
}
