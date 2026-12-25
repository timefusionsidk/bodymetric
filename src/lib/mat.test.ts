import { describe, expect, it } from 'vitest'
import { MatLayout, countPieces, seeded, splitLoad } from './mat'
import { calculateBmi } from './bmi'

const load = (mat: MatLayout, inside: boolean) =>
  mat.pieces.filter((p) => p.inside === inside).reduce((sum, p) => sum + p.part, 0)

describe('the mat', () => {
  it('puts exactly the BMI on one square metre and loses no weight', () => {
    const mat = new MatLayout(seeded(1))
    for (const [cm, kg] of [[170, 65], [150, 90.5], [201, 70], [170, 66], [101, 20], [272, 450]]) {
      mat.set(cm / 100, kg)
      expect(load(mat, true)).toBeCloseTo(calculateBmi(cm, kg), 1)
      expect(load(mat, true) + load(mat, false)).toBeCloseTo(kg, 1)
    }
  })

  it('keeps everything on the mat when it is smaller than a square metre', () => {
    expect(splitLoad(0.8, 11)).toEqual({ inside: 11, outside: 0 })
  })

  it('settles with every piece on its own side of the frame', () => {
    const mat = new MatLayout(seeded(2))
    mat.set(1.7, 65)
    mat.settle()
    for (const p of mat.pieces) {
      expect(Math.max(p.x, p.y)).toBeLessThan(1.7)
      expect(Math.min(p.x, p.y)).toBeGreaterThan(0)
      expect(Math.max(p.x, p.y) < 1).toBe(p.inside)
    }
  })

  it('never leaves two pieces stacked after the mat shrinks', () => {
    const mat = new MatLayout(seeded(3))
    mat.set(1.7, 65)
    mat.settle()
    mat.set(0.8, 65)
    mat.set(0.8, 11)
    mat.settle()
    const gaps = mat.pieces.flatMap((a, i) => mat.pieces.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y)))
    expect(Math.min(...gaps)).toBeGreaterThan(mat.spacing * 0.5)
  })

  it('cuts a piece for part of a kilogram, but not for rounding dust', () => {
    expect(countPieces(22.5)).toEqual({ count: 23, part: 0.5 })
    expect(countPieces(64.9999)).toEqual({ count: 65, part: 1 })
  })
})
