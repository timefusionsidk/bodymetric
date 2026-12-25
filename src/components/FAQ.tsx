const faqs = [
  {
    q: 'Is BodyMetric free to use?',
    a: 'Yes. The calculator is free, requires no account, and has no usage limit.',
  },
  {
    q: 'Do you store my height, weight, or age?',
    a: 'No, not by default. BMI is calculated entirely in your browser and is never sent to a server. If BodyMetric ever offers to remember your last entry, that setting is opt-in and stored only on your device: see the Privacy Policy for details.',
  },
  {
    q: 'Why does BodyMetric ask for my age?',
    a: 'BMI is interpreted differently depending on age. Adults (20 and older) use four fixed categories. People under 20 are still growing, so BMI is compared to age- and sex-specific percentiles instead. A fixed adult range would misclassify them.',
  },
  {
    q: 'Can BMI tell me if I’m healthy?',
    a: 'No. BMI is a screening measure based only on height and weight. It doesn’t measure body fat, muscle, or overall health directly, and it isn’t a diagnosis. It can be a useful starting point for a conversation with a healthcare provider.',
  },
  {
    q: 'Why is my BMI category different from what I expected?',
    a: 'BMI doesn’t account for muscle mass, bone density, age, sex, or body composition, so athletic or muscular people are sometimes categorized differently than their overall health would suggest. The category is a statistical range, not a personal judgment.',
  },
  {
    q: 'What should I do with a BMI in the overweight or obesity range?',
    a: 'Consider it one data point among many. If you have questions about what it means for you, a doctor or registered dietitian can put it in context alongside your medical history and other measurements. BodyMetric doesn’t provide weight-loss targets or calorie guidance.',
  },
]

export default function FAQ() {
  return (
    <section id="faq" className="faq">
      <h2>Questions people ask</h2>
      <div>
        {faqs.map((item, i) => (
          <details key={item.q} open={i === 0}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
