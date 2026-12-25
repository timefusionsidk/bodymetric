import { useState } from 'react'
import { sound } from '../lib/sound'
import SquareMetre from './SquareMetre'

const points = [
  { title: 'Averages don’t describe individuals', body: 'BMI categories come from population-level research. Age, sex, ethnicity, bone structure and overall health all shape what a given BMI means for one person.' },
  { title: 'It works differently for growing bodies', body: 'Children and teens are read with age- and sex-specific percentiles, not the fixed adult ranges. That’s why BodyMetric handles them separately.' },
  { title: 'It’s a screening tool, not a diagnosis', body: 'A BMI result can be a helpful starting point for a conversation with a doctor. It isn’t a measurement of health on its own.' },
]

// Illustrations only: how many of the 25 pieces are muscle, then fat. The rest is everything else.
const KG = 25
const mixes = [
  { name: 'More muscle', muscle: 15, fat: 3 },
  { name: 'Somewhere between', muscle: 10, fat: 7 },
  { name: 'More fat', muscle: 6, fat: 12 },
]

export default function Limitations() {
  const [pick, setPick] = useState(0)
  const { muscle, fat } = mixes[pick]
  return (
    <section id="limitations" className="limits">
      <h2>What the mat can’t see</h2>
      <div className="swap">
        <SquareMetre kg={KG} fill={(i) => (i < muscle ? '#c2185b' : i < muscle + fat ? '#ffb41f' : '#1d0d52')} />
        <div>
          <h3>It doesn’t separate muscle from fat</h3>
          <p>A kilogram is a kilogram. Change what this square metre is made of and watch the number.</p>
          <div className="choices" role="group" aria-label="What the weight is made of">
            {mixes.map((m, i) => (
              <button key={m.name} type="button" aria-pressed={i === pick} onClick={() => { sound.tap(); setPick(i) }}>
                {m.name}
              </button>
            ))}
          </div>
          <ul className="key">
            <li><i style={{ background: '#c2185b' }} />Muscle {muscle} kg</li>
            <li><i style={{ background: '#ffb41f' }} />Fat {fat} kg</li>
            <li><i style={{ background: '#1d0d52' }} />Everything else {KG - muscle - fat} kg</li>
          </ul>
          <p className="same">BMI <b>{KG}.0</b> every time</p>
          <small>Mixes are made up to show the idea.</small>
        </div>
      </div>
      <ul className="points">
        {points.map((p) => (
          <li key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
