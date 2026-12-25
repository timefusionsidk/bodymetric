import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import {
  CATEGORY_LABEL,
  CATEGORY_RANGE_LABEL,
  LIMITS,
  calculateBmi,
  classifyAdultBmi,
  cmToFtIn,
  ftInToCm,
  getAgeBand,
  healthyWeightRangeKg,
  kgToLb,
  lbToKg,
  roundBmi,
  validateAge,
  validateImperialHeight,
  validateImperialWeight,
  validateMetricHeight,
  validateMetricWeight,
  type FieldError,
  type UnitSystem,
} from '../lib/bmi'
import { BAND_COLOR, NO_BAND_COLOR } from '../lib/look'
import { EXAMPLE, type Measure } from '../lib/measure'
import { sound } from '../lib/sound'
import Mat from './Mat'
import WeightStrip from './WeightStrip'

const EXAMPLE_AGE = '30'

const round1 = (n: number) => Math.round(n * 10) / 10
const clamp = (n: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, n))

/** Feet and inches to one decimal, never "5 ft 12 in". */
function toFtIn(cm: number) {
  const { ft, inches } = cmToFtIn(cm)
  const rounded = round1(inches)
  return rounded >= 12 ? { ft: ft + 1, inches: 0 } : { ft, inches: rounded }
}

const heightFields = ({ heightCm }: Measure) => {
  const { ft, inches } = toFtIn(heightCm)
  return { cm: String(round1(heightCm)), ft: String(ft), inch: String(inches) }
}
const weightFields = ({ weightKg }: Measure) => ({ kg: String(round1(weightKg)), lb: String(round1(kgToLb(weightKg))) })

interface NumberFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  unit: string
  bad?: boolean
  onText: (text: string) => void
}

function NumberField({ id, label, unit, bad, onText, ...rest }: NumberFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div>
        <input
          {...rest}
          id={id}
          type="text"
          autoComplete="off"
          maxLength={6}
          aria-invalid={bad || undefined}
          aria-describedby={bad ? 'measure-error' : undefined}
          onFocus={(e) => e.target.select()}
          onChange={(e) => onText(e.target.value.replace(',', '.'))}
        />
        <span>{unit}</span>
      </div>
    </div>
  )
}

export default function Calculator({ onMeasure }: { onMeasure: (m: Measure) => void }) {
  const [unit, setUnit] = useState<UnitSystem>('metric')
  const [text, setText] = useState({ ...heightFields(EXAMPLE), ...weightFields(EXAMPLE), age: EXAMPLE_AGE })
  const [touched, setTouched] = useState({ size: false, age: false })
  const [showErrors, setShowErrors] = useState(false)
  const [copied, setCopied] = useState('')
  const [spoken, setSpoken] = useState('')
  const last = useRef<Measure>(EXAMPLE)

  const metric = unit === 'metric'
  const heightError = metric ? validateMetricHeight(text.cm) : validateImperialHeight(text.ft, text.inch)
  const weightError = metric ? validateMetricWeight(text.kg) : validateImperialWeight(text.lb)
  const ageError = validateAge(text.age)
  const errors = [heightError, weightError, ageError].filter((e): e is FieldError => e !== null)
  const bad = (...fields: string[]) => showErrors && errors.some((e) => fields.includes(e.field))

  // The mat keeps the last sensible size while a number is half typed.
  const heightCm = heightError ? last.current.heightCm : metric ? Number(text.cm) : ftInToCm(Number(text.ft), Number(text.inch))
  const weightKg = weightError ? last.current.weightKg : metric ? Number(text.kg) : lbToKg(Number(text.lb))

  const ready = errors.length === 0
  const unrounded = calculateBmi(heightCm, weightKg)
  const bmi = roundBmi(unrounded).toFixed(1)
  const band = ageError ? 'adult' : getAgeBand(Number(text.age))
  const category = band === 'adult' ? classifyAdultBmi(unrounded) : null
  const color = category ? BAND_COLOR[category] : NO_BAND_COLOR

  const tall = toFtIn(heightCm)
  const heightLabel = metric ? `${round1(heightCm)} cm` : `${tall.ft} ft ${tall.inches} in`
  const weightLabel = metric ? `${round1(weightKg)} kg` : `${round1(kgToLb(weightKg))} lb`

  useEffect(() => {
    last.current = { heightCm, weightKg }
    onMeasure(last.current)
  }, [heightCm, weightKg, onMeasure])

  // Speak the result once the numbers stop moving, and only then complain about a half-typed one.
  const summary = !ready
    ? ''
    : band === 'too-young'
      ? 'BMI isn’t used under age 2.'
      : `BMI ${bmi}${category ? `, ${CATEGORY_LABEL[category]}` : ''}, at ${heightLabel} and ${weightLabel}`
  const fault = errors[0]?.message ?? ''
  useEffect(() => {
    const timer = setTimeout(() => {
      setSpoken(summary)
      setShowErrors(fault !== '')
    }, 900)
    return () => clearTimeout(timer)
  }, [summary, fault])

  function edit(change: Partial<typeof text>) {
    setText((t) => ({ ...t, ...change }))
    setTouched((t) => ('age' in change ? { ...t, age: true } : { ...t, size: true }))
    setShowErrors(false)
    setCopied('')
  }

  /** Heights from the mat land on whole centimetres or half inches. */
  function setHeight(cm: number) {
    const next = clamp(metric ? Math.round(cm) : (Math.round((cm / 2.54) * 2) / 2) * 2.54, LIMITS.heightCm)
    if (Math.abs(next - heightCm) < 0.01) return
    sound.tick()
    edit(heightFields({ heightCm: next, weightKg }))
  }

  function setWeight(kg: number, whole = false) {
    const step = metric ? 0.5 : lbToKg(1)
    const next = clamp(whole ? kg : Math.round(kg / step) * step, LIMITS.weightKg)
    if (Math.abs(next - weightKg) < 0.01) return
    if (!whole) sound.tick()
    edit(weightFields({ heightCm, weightKg: next }))
  }

  function switchUnit(next: UnitSystem) {
    if (next === unit) return
    sound.tap()
    setText((t) => ({ ...t, ...heightFields({ heightCm, weightKg }), ...weightFields({ heightCm, weightKg }) }))
    setUnit(next)
  }

  function reset() {
    sound.tap()
    last.current = EXAMPLE
    setText({ ...heightFields(EXAMPLE), ...weightFields(EXAMPLE), age: EXAMPLE_AGE })
    setTouched({ size: false, age: false })
    setCopied('')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`BMI ${bmi} (${heightLabel}, ${weightLabel})`)
      setCopied('Copied')
      sound.tap()
    } catch {
      setCopied('Copying is blocked here')
    }
  }

  const range = healthyWeightRangeKg(heightCm)
  const [low, high] = metric ? [range.minKg, range.maxKg] : [kgToLb(range.minKg), kgToLb(range.maxKg)]
  const rangeLabel = `${(Math.ceil(low * 10) / 10).toFixed(1)} to ${(Math.floor(high * 10) / 10).toFixed(1)} ${metric ? 'kg' : 'lb'}`

  return (
    <section className="stage" id="calculator" aria-label="BMI calculator">
      <div className="work">
        <div className="intro">
          <h1>BodyMetric</h1>
          <p>Lay your height out as a square mat. Spread your weight evenly across it. What lands on one square metre is your BMI.</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); setShowErrors(true) }} noValidate>
          <div className="row">
            <div className="units" role="group" aria-label="Units">
              <button type="button" aria-pressed={metric} onClick={() => switchUnit('metric')}>cm, kg</button>
              <button type="button" aria-pressed={!metric} onClick={() => switchUnit('imperial')}>ft, lb</button>
            </div>
            {touched.size || touched.age ? (
              <button type="button" className="quiet" onClick={reset}>Start over</button>
            ) : (
              <p>This is an example. Put in your own.</p>
            )}
          </div>
          <div className={metric ? 'fields' : 'fields imperial'}>
            {metric ? (
              <NumberField id="height-cm" label="Height" unit="cm" inputMode="decimal" value={text.cm} bad={bad('heightCm')} onText={(cm) => edit({ cm })} />
            ) : (
              <>
                <NumberField id="height-ft" label="Height, feet" unit="ft" inputMode="numeric" value={text.ft} bad={bad('heightFt')} onText={(ft) => edit({ ft })} />
                <NumberField id="height-in" label="Inches" unit="in" inputMode="decimal" value={text.inch} bad={bad('heightIn', 'heightFt')} onText={(inch) => edit({ inch })} />
              </>
            )}
            <NumberField id="weight" label="Weight" unit={metric ? 'kg' : 'lb'} inputMode="decimal" value={metric ? text.kg : text.lb} bad={bad('weightKg', 'weightLb')} onText={(v) => edit(metric ? { kg: v } : { lb: v })} />
            <NumberField id="age" label="Age" unit="years" inputMode="numeric" value={text.age} bad={bad('age')} onText={(age) => edit({ age })} />
          </div>
          {showErrors && fault ? (
            <p id="measure-error" className="note" role="alert">{fault}</p>
          ) : touched.size && !touched.age ? (
            <p className="note">Age is still the example. Change it if it isn’t yours, because the ranges only fit adults.</p>
          ) : null}
        </form>

        <div className="result">
          {band === 'too-young' ? (
            <div className="young">
              <h2>BMI isn’t used under age 2</h2>
              <p>For a child this young, growth is best tracked by a pediatrician using weight-for-length and head circumference charts. Please talk to your child’s doctor about their growth.</p>
            </div>
          ) : (
            <>
              <p className="digits" style={{ color }}>
                <span className="sr">{category ? 'Your BMI is ' : 'Mathematical BMI is '}</span>
                {ready ? bmi : '–'}
              </p>
              <div className="meaning">
                {!ready ? (
                  <p>Waiting for a full set of numbers.</p>
                ) : category ? (
                  <>
                    <h2>{CATEGORY_LABEL[category]}</h2>
                    <p>
                      Adult range: {CATEGORY_RANGE_LABEL[category].toLowerCase()}. At {heightLabel}, the healthy range works out as {rangeLabel}. That’s arithmetic, not a target.
                    </p>
                    <button type="button" onClick={copy}>{copied || 'Copy result'}</button>
                  </>
                ) : (
                  <>
                    <h2>Still growing</h2>
                    <p>From 2 to 19, BMI is read with age- and sex-specific percentiles, so no adult range is shown.</p>
                    <a className="button" href="https://www.cdc.gov/bmi/child-teen-calculator/index.html" target="_blank" rel="noreferrer noopener">
                      Use the CDC child and teen calculator
                    </a>
                  </>
                )}
              </div>
            </>
          )}
        </div>
        <p className="sr" role="status">{spoken}</p>
      </div>

      <figure>
        <Mat
          heightCm={heightCm}
          weightKg={weightKg}
          color={color}
          heightLabel={heightLabel}
          onHeight={setHeight}
          onNudgeHeight={(n) => setHeight(heightCm + n * (metric ? 1 : 1.27))}
          onWeight={(kg) => setWeight(kg, true)}
        />
        <figcaption>
          {band === 'too-young' ? null : heightCm < 100 ? (
            <strong>This mat is smaller than a square metre. Just as crowded, a full one would hold {bmi}&nbsp;kg.</strong>
          ) : (
            <strong>The white square metre holds {bmi}&nbsp;kg.</strong>
          )}{' '}
          Each t is one kilogram{metric ? '' : ', about 2.2 lb'}. Tap the mat to add one, or tap a t to take it off.
        </figcaption>
      </figure>

      <WeightStrip heightCm={heightCm} weightKg={weightKg} weightLabel={weightLabel} unit={unit} adult={category !== null} onWeight={setWeight} />
    </section>
  )
}
