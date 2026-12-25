import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import Calculator from './Calculator'

beforeAll(() => {
  // jsdom has no canvas. The mat's own maths is tested in mat.test.ts.
  HTMLCanvasElement.prototype.getContext = (() => null) as never
})

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('Calculator', () => {
  it('updates as you type, with the adult range', () => {
    render(<Calculator onMeasure={() => {}} />)
    expect(screen.getByText('22.5')).toBeInTheDocument()
    type('Weight', '80')
    expect(screen.getByText('27.7')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Overweight' })).toBeInTheDocument()
  })

  it('shows no adult range from 2 to 19 and no BMI under 2', () => {
    render(<Calculator onMeasure={() => {}} />)
    type('Age', '15')
    expect(screen.queryByRole('heading', { name: 'Healthy weight' })).toBeNull()
    expect(screen.getByRole('link', { name: /CDC/ })).toBeInTheDocument()
    type('Age', '1')
    expect(screen.queryByText('22.5')).toBeNull()
    expect(screen.getByRole('heading', { name: /under age 2/ })).toBeInTheDocument()
  })

  it('keeps the measurements when units change', () => {
    render(<Calculator onMeasure={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'ft, lb' }))
    expect(screen.getByLabelText('Height, feet')).toHaveValue('5')
    expect(screen.getByLabelText('Inches')).toHaveValue('6.9')
    expect(screen.getByLabelText('Weight', { selector: '#weight' })).toHaveValue('143.3')
    fireEvent.click(screen.getByRole('button', { name: 'cm, kg' }))
    expect(screen.getByText('22.5')).toBeInTheDocument()
  })

  it('hides the result and explains a bad number', () => {
    vi.useFakeTimers()
    render(<Calculator onMeasure={() => {}} />)
    type('Height', '17')
    expect(screen.queryByText('22.5')).toBeNull()
    act(() => void vi.advanceTimersByTime(1000))
    expect(screen.getByRole('alert')).toHaveTextContent('between 45 and 272 cm')
    vi.useRealTimers()
  })
})
