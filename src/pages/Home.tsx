import { useEffect, useState } from 'react'
import Calculator from '../components/Calculator'
import HowItWorks from '../components/HowItWorks'
import Ranges from '../components/Ranges'
import Limitations from '../components/Limitations'
import FAQ from '../components/FAQ'
import AdSlot from '../components/AdSlot'
import { EXAMPLE, type Measure } from '../lib/measure'

export default function Home() {
  const [measure, setMeasure] = useState<Measure>(EXAMPLE)

  useEffect(() => {
    document.title = 'BMI Calculator – Calculate and Understand Your Result | BodyMetric'
  }, [])

  return (
    <>
      <Calculator onMeasure={setMeasure} />
      <HowItWorks {...measure} />
      <AdSlot label="Between How it works and the four ranges" />
      <Ranges />
      <Limitations />
      <FAQ />
    </>
  )
}
