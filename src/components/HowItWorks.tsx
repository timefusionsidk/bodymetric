import { T_PATH } from '../lib/look'
import { calculateBmi, roundBmi } from '../lib/bmi'
import type { Measure } from '../lib/measure'

const round1 = (n: number) => Math.round(n * 10) / 10

export default function HowItWorks({ heightCm, weightKg }: Measure) {
  const metres = (heightCm / 100).toFixed(2)
  const area = (heightCm / 100) ** 2
  const steps = [
    {
      title: 'Measure height and weight',
      body: 'BMI only needs two inputs: your height and your weight, in either metric or imperial units.',
      art: (
        <>
          <path className="ink" d="M22 10v80M16 10h12M16 90h12M19 30h6M19 50h6M19 70h6" />
          <path className="blue" d={T_PATH} transform="translate(28 1) scale(1.9)" />
        </>
      ),
    },
    {
      title: 'Turn height into a square',
      body: 'Multiply your height in metres by itself. Pounds and inches are converted first, then the same formula runs.',
      art: (
        <>
          <rect className="mint" x="20" y="10" width="80" height="80" />
          <path className="ink" d="M10 10v80M4 10h12M4 90h12M20 100h80M20 94v12M100 94v12" />
        </>
      ),
    },
    {
      title: 'Share the weight across it',
      body: 'Divide your weight by that area. For adults 20 and older, the answer is compared with four standard ranges.',
      art: (
        <>
          <rect className="mint" x="20" y="10" width="80" height="80" />
          <rect className="white" x="20" y="43" width="47" height="47" />
          {[[32, 55], [52, 57], [40, 76], [60, 77], [80, 80], [84, 56], [70, 30], [90, 27], [50, 26], [30, 24]].map(([x, y], i) => (
            <rect key={i} className={i < 4 ? 'blue' : 'dark'} x={x - 5} y={y - 5} width="10" height="10" rx="3" />
          ))}
        </>
      ),
    },
  ]
  return (
    <section id="how-it-works" className="how">
      <h2>How BMI works</h2>
      <p className="lead">Body mass index is a simple ratio, not a body scan. Here’s the full calculation with the numbers above, nothing hidden.</p>
      <p className="formula">
        <span>{round1(weightKg)} kg</span>
        <i>÷</i>
        <span>
          ({metres} × {metres}) m²
        </span>
        <i>=</i>
        <span>
          {round1(weightKg)} ÷ {area.toFixed(2)}
        </span>
        <i>=</i>
        <b>{roundBmi(calculateBmi(heightCm, weightKg)).toFixed(1)}</b>
      </p>
      <ol>
        {steps.map((step) => (
          <li key={step.title}>
            <svg viewBox="0 0 120 110" aria-hidden="true">{step.art}</svg>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
