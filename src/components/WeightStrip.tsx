import { useRef, type PointerEvent } from 'react'
import { CATEGORY_LABEL, kgToLb, lbToKg, type AdultCategory, type UnitSystem } from '../lib/bmi'
import { BAND_COLOR, NO_BAND_COLOR, T_PATH } from '../lib/look'

interface WeightStripProps {
  heightCm: number
  weightKg: number
  weightLabel: string
  unit: UnitSystem
  /** Adult ranges are only drawn when they apply. */
  adult: boolean
  onWeight: (kg: number) => void
}

// The strip runs over a fixed span of BMI, so the four ranges stay put
// and the weights slide along underneath as the height changes.
const FROM = 12
const TO = 42
const BANDS: { key: AdultCategory; to: number }[] = [
  { key: 'underweight', to: 18.5 },
  { key: 'healthy', to: 25 },
  { key: 'overweight', to: 30 },
  { key: 'obesity', to: TO },
]

export default function WeightStrip({ heightCm, weightKg, weightLabel, unit, adult, onWeight }: WeightStripProps) {
  const box = useRef<HTMLDivElement>(null)
  const pulling = useRef(false)
  const area = (heightCm / 100) ** 2
  const spot = (kg: number) => ((kg / area - FROM) / (TO - FROM)) * 100
  const at = Math.min(100, Math.max(0, spot(weightKg)))

  const show = unit === 'metric' ? (kg: number) => kg : kgToLb
  const back = unit === 'metric' ? (n: number) => n : lbToKg
  const span = show((TO - FROM) * area)
  const gap = [1, 2, 5, 10, 20, 50].find((g) => span / g <= 14) ?? 100
  const ticks: number[] = []
  for (let n = Math.ceil(show(FROM * area) / gap) * gap; n <= show(TO * area); n += gap) ticks.push(n)

  function pull(e: PointerEvent) {
    if (!pulling.current) return
    const r = box.current!.getBoundingClientRect()
    const k = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    onWeight((FROM + k * (TO - FROM)) * area)
  }

  let start = FROM
  return (
    <div
      ref={box}
      className="strip"
      onPointerDown={(e) => {
        pulling.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        pull(e)
      }}
      onPointerMove={pull}
      onPointerUp={() => (pulling.current = false)}
      onPointerCancel={() => (pulling.current = false)}
    >
      <div className="bands" aria-hidden="true">
        {adult ? (
          BANDS.map((band) => {
            const width = ((band.to - start) / (TO - FROM)) * 100
            start = band.to
            return (
              <span key={band.key} style={{ width: `${width}%`, background: BAND_COLOR[band.key] }}>
                {CATEGORY_LABEL[band.key]}
              </span>
            )
          })
        ) : (
          <span style={{ width: '100%', background: NO_BAND_COLOR }}>Adult ranges don’t apply at this age</span>
        )}
      </div>
      <div className="ticks" aria-hidden="true">
        {ticks.map((n) => {
          const left = spot(back(n))
          return left > 2 && left < 97 ? (
            <span key={n} style={{ left: `${left}%` }}>
              {n}
            </span>
          ) : null
        })}
      </div>
      <input
        type="range"
        aria-label="Weight strip"
        min={Math.max(2, FROM * area)}
        max={Math.min(450, TO * area)}
        step="any"
        value={weightKg}
        aria-valuetext={weightLabel}
        onChange={() => {}}
        onKeyDown={(e) => {
          const steps = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]
          if (!steps) return
          e.preventDefault()
          onWeight(back(Math.round(show(weightKg)) + steps))
        }}
      />
      <div className="pin" style={{ left: `${at}%` }} aria-hidden="true">
        <b>{weightLabel}</b>
        <svg viewBox="0 0 48 48">
          <rect width="48" height="48" rx="13" />
          <path d={T_PATH} />
        </svg>
      </div>
    </div>
  )
}
