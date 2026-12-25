import { useEffect } from 'react'

export default function Contact() {
  useEffect(() => { document.title = 'Contact | BodyMetric' }, [])
  return <div className="page"><div><h1>Contact BodyMetric</h1><p>For feedback, accessibility concerns, or questions about this calculator, email us. Please do not include private health details.</p><a className="button" href="mailto:timefusions.idk@gmail.com">timefusions.idk@gmail.com</a><p>BodyMetric provides general information only and cannot provide medical advice.</p></div></div>
}
