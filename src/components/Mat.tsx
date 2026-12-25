import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { MatLayout } from '../lib/mat'
import { PIECE_PATH } from '../lib/look'
import { sound } from '../lib/sound'

interface MatProps {
  heightCm: number
  weightKg: number
  color: string
  heightLabel: string
  onHeight: (cm: number) => void
  onNudgeHeight: (steps: number) => void
  onWeight: (kg: number) => void
}

const GROUND_INK = '#eafff0'
const PIECE_INK = '#0a3b2e'
const BLUE = '#2348ef'
const PAD = { left: 50, right: 34, top: 34, bottom: 48 }

function mix(from: number[], to: number[], k: number) {
  return from.map((v, i) => v + (to[i] - v) * k)
}
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

export default function Mat({ heightCm, weightKg, color, heightLabel, onHeight, onNudgeHeight, onWeight }: MatProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const layout = useRef<MatLayout | null>(null)
  if (!layout.current) layout.current = new MatLayout()
  const view = useRef({ width: 0, height: 0, x: 0, y: 0, scale: 1 })
  const look = useRef({ color, now: rgb(color), label: heightLabel })
  const tapped = useRef<{ x: number; y: number }>()
  const grab = useRef<number | null>(null)
  const wake = useRef<() => void>(() => {})

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const shape = new Path2D(PIECE_PATH)
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    function draw() {
      const mat = layout.current!
      const v = view.current
      const side = mat.drawSide
      const box = Math.min(v.width - PAD.left - PAD.right, v.height - PAD.top - PAD.bottom)
      const scale = (v.scale = box / Math.max(2.1, side))
      const x0 = (v.x = PAD.left + (v.width - PAD.left - PAD.right - box) / 2)
      const y0 = (v.y = v.height - PAD.bottom)
      const c = ctx!
      const ratio = canvas.width / v.width
      c.setTransform(ratio, 0, 0, ratio, 0, 0)
      c.clearRect(0, 0, v.width, v.height)

      // Height ruler up the left side.
      c.fillStyle = c.strokeStyle = GROUND_INK
      c.lineWidth = 2
      c.font = "600 13px 'Instrument Sans', sans-serif"
      c.textAlign = 'right'
      c.textBaseline = 'middle'
      c.beginPath()
      for (let cm = 0; cm * scale <= box * 100 + 1; cm += 10) {
        const y = y0 - (cm / 100) * scale
        c.moveTo(x0 - 8, y)
        c.lineTo(x0 - (cm % 50 ? 13 : 20), y)
        if (cm % 50 === 0 && cm) c.fillText(String(cm), x0 - 25, y)
      }
      c.stroke()

      // The mat, and one square metre of it.
      const px = side * scale
      const m = scale
      c.fillStyle = `rgb(${look.current.now.map(Math.round).join()})`
      c.fillRect(x0, y0 - px, px, px)
      c.fillStyle = '#fff'
      const patch = Math.min(m, px)
      c.fillRect(x0, y0 - patch, patch, patch)
      if (side < 1) {
        c.setLineDash([7, 7])
        c.strokeRect(x0, y0 - m, m, m)
        c.setLineDash([])
      }

      // One piece per kilogram.
      const size = Math.min(0.118, mat.spacing * 0.76) * scale
      for (const p of mat.pieces) {
        c.save()
        c.translate(x0 + p.drawX * scale, y0 - p.drawY * scale)
        c.rotate(p.tilt)
        const k = (size / 48) * p.size
        c.scale(k, k)
        c.translate(-24, -24)
        c.globalAlpha = Math.min(1, Math.max(0, 1.9 - p.size * 0.8))
        c.fillStyle = p.inside ? BLUE : PIECE_INK
        if (p.part < 1) {
          const alpha = c.globalAlpha
          c.globalAlpha = alpha * 0.2
          c.fill(shape, 'evenodd')
          c.globalAlpha = alpha
          c.beginPath()
          c.rect(0, 0, 48 * p.part, 48)
          c.clip()
        }
        c.fill(shape, 'evenodd')
        c.restore()
      }

      // Both sides of the mat are your height.
      const bracket = (from: number, to: number, y: number, text: string) => {
        c.strokeStyle = c.fillStyle = GROUND_INK
        c.beginPath()
        c.moveTo(from + 1, y - 5)
        c.lineTo(from + 1, y + 5)
        c.moveTo(from, y)
        c.lineTo(to, y)
        c.moveTo(to - 1, y - 5)
        c.lineTo(to - 1, y + 5)
        c.stroke()
        c.textAlign = 'center'
        c.font = "700 15px 'Instrument Sans', sans-serif"
        c.fillText(text, (from + to) / 2, y + 19)
      }
      bracket(x0, x0 + m, y0 + 12, '1 metre')
      const spare = px - m
      if (spare > 90) {
        c.textAlign = 'right'
        c.font = "700 15px 'Instrument Sans', sans-serif"
        c.fillText(look.current.label, x0 + px, y0 + 31)
      }
      knobRef.current!.style.transform = `translate(${x0 + px}px, ${y0 - px}px)`
    }

    function tick() {
      frame = 0
      const mat = layout.current!
      const goal = rgb(look.current.color)
      if (calm.matches) {
        mat.settle()
        look.current.now = goal
        draw()
        return
      }
      const moving = mat.step()
      look.current.now = mix(look.current.now, goal, 0.16)
      draw()
      if (moving) frame = requestAnimationFrame(tick)
    }
    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const watcher = new ResizeObserver(() => {
      const { width, height } = canvas.getBoundingClientRect()
      if (!width) return
      const ratio = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      view.current.width = width
      view.current.height = height
      draw()
    })
    watcher.observe(canvas)
    document.fonts?.ready.then(draw)
    return () => {
      watcher.disconnect()
      cancelAnimationFrame(frame)
      wake.current = () => {}
    }
  }, [])

  useEffect(() => {
    layout.current!.set(heightCm / 100, weightKg, tapped.current)
    tapped.current = undefined
    look.current.color = color
    look.current.label = heightLabel
    wake.current()
  }, [heightCm, weightKg, color, heightLabel])

  /** A pointer's place on the mat, in metres. */
  function place(e: { clientX: number; clientY: number }) {
    const r = canvasRef.current!.getBoundingClientRect()
    const v = view.current
    return { x: (e.clientX - r.left - v.x) / v.scale, y: (r.top + v.y - e.clientY) / v.scale }
  }

  function tap(e: { clientX: number; clientY: number }) {
    const at = place(e)
    const side = heightCm / 100
    if (at.x < 0 || at.y < 0 || at.x > side || at.y > side) return
    const mat = layout.current!
    const hit = mat.at(at.x, at.y, Math.max(0.05, 14 / view.current.scale))
    if (hit) {
      if (weightKg - 1 < 2) return
      mat.remove(hit)
      sound.lift()
      onWeight(weightKg - 1)
    } else {
      tapped.current = at
      sound.drop()
      onWeight(weightKg + 1)
    }
  }

  function pull(e: PointerEvent) {
    if (grab.current === null) return
    const at = place(e)
    onHeight(Math.min(230, Math.max(50, ((at.x + at.y) / 2 + grab.current) * 100)))
  }

  function key(e: KeyboardEvent) {
    const steps = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]
    if (!steps) return
    e.preventDefault()
    onNudgeHeight(steps)
  }

  return (
    <div className="mat">
      <canvas ref={canvasRef} aria-hidden="true" onClick={tap} />
      <div
        ref={knobRef}
        className="knob"
        role="slider"
        tabIndex={0}
        aria-label="Height, the side of the mat"
        aria-valuemin={45}
        aria-valuemax={272}
        aria-valuenow={Math.round(heightCm)}
        aria-valuetext={heightLabel}
        onKeyDown={key}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          const at = place(e)
          grab.current = heightCm / 100 - (at.x + at.y) / 2
        }}
        onPointerMove={pull}
        onPointerUp={() => (grab.current = null)}
        onPointerCancel={() => (grab.current = null)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 18 18 6M10 5.5h8.5V14M5.5 10v8.5H14" />
        </svg>
      </div>
    </div>
  )
}
