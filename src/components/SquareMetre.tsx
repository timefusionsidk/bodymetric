import { useMemo } from 'react'
import { MatLayout, seeded } from '../lib/mat'
import { PIECE_PATH } from '../lib/look'

interface SquareMetreProps {
  /** Kilograms on this square metre, in whole pieces. */
  kg: number
  /** Fill for each piece, by its place in the list. */
  fill?: (index: number) => string
  ground?: string
}

/** A still picture of one square metre of mat. */
export default function SquareMetre({ kg, fill = () => '#2348ef', ground = '#fff' }: SquareMetreProps) {
  const layout = useMemo(() => {
    const mat = new MatLayout(seeded(kg * 7 + 3))
    mat.set(1, kg)
    mat.settle()
    return mat
  }, [kg])
  const size = Math.min(0.118, layout.spacing * 0.76) * 100
  return (
    <svg className="metre" viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill={ground} />
      {layout.pieces.map((p, i) => (
        <path
          key={i}
          d={PIECE_PATH}
          fillRule="evenodd"
          fill={fill(i)}
          transform={`translate(${(p.x * 100).toFixed(2)} ${(100 - p.y * 100).toFixed(2)}) rotate(${(p.tilt * 57).toFixed(1)}) scale(${(size / 48).toFixed(4)}) translate(-24 -24)`}
        />
      ))}
    </svg>
  )
}
