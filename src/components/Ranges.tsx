import { CATEGORY_LABEL, CATEGORY_RANGE_LABEL, type AdultCategory } from '../lib/bmi'
import { BAND_COLOR } from '../lib/look'
import SquareMetre from './SquareMetre'

const ranges: { key: AdultCategory; kg: number; note: string }[] = [
  { key: 'underweight', kg: 17, note: 'May indicate insufficient energy intake for some people, but can also reflect body type or a fast metabolism.' },
  { key: 'healthy', kg: 22, note: 'Associated with lower average health risk in large population studies, though individual health varies widely.' },
  { key: 'overweight', kg: 27, note: 'A signal worth noting alongside other measures, not a verdict on any one person’s health.' },
  { key: 'obesity', kg: 34, note: 'Linked to higher average risk of some conditions in population studies. Individual risk depends on many factors.' },
]

export default function Ranges() {
  return (
    <section id="understanding" className="ranges">
      <div>
        <h2>Four ranges, one square metre each</h2>
        <p className="lead">These are the adult BMI ranges, and what population research says about each, without turning a number into a verdict.</p>
      </div>
      <ul>
        {ranges.map(({ key, kg, note }) => (
          <li key={key} style={{ background: BAND_COLOR[key] }}>
            <SquareMetre kg={kg} />
            <h3>{CATEGORY_LABEL[key]}</h3>
            <p className="span">{CATEGORY_RANGE_LABEL[key]}</p>
            <p>{note}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
