// The mat: a square whose side is your height, with one piece per kilogram
// spread evenly across it. The pieces that land on one square metre are the BMI.
// This file only decides where the pieces go. Drawing happens in Mat.tsx.

export interface Piece {
  /** Where the piece wants to be, in metres from the bottom-left corner. */
  x: number
  y: number
  /** Where it is drawn. It trails the position above, so moves look smooth. */
  drawX: number
  drawY: number
  inside: boolean
  /** 1 for a whole kilogram, less for the last cut piece. */
  part: number
  tilt: number
  size: number
}

const FRAME = 1
const TINY = 0.02

/** How many pieces a load needs: whole ones, plus one cut piece for any remainder. */
export function countPieces(kg: number): { count: number; part: number } {
  const whole = Math.floor(kg + TINY)
  const rest = kg - whole
  return rest > TINY ? { count: whole + 1, part: rest } : { count: whole, part: 1 }
}

/** Kilograms on the square metre, and on the rest of the mat. */
export function splitLoad(heightM: number, weightKg: number): { inside: number; outside: number } {
  if (heightM <= FRAME) return { inside: weightKg, outside: 0 }
  const inside = weightKg / (heightM * heightM)
  return { inside, outside: weightKg - inside }
}

/** Repeatable random numbers, so drawings look the same on every visit. */
export function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class MatLayout {
  pieces: Piece[] = []
  /** Side of the mat as drawn, easing towards `side`. */
  drawSide = 0
  side = 0
  spacing = 1
  private restless = 0

  constructor(private random: () => number = Math.random) {}

  /** Change the load. `near` is where the person tapped, if they did. */
  set(heightM: number, weightKg: number, near?: { x: number; y: number }) {
    const first = this.side === 0
    this.side = heightM
    if (first) this.drawSide = heightM
    const load = splitLoad(heightM, weightKg)
    this.spacing = Math.sqrt((2 / Math.sqrt(3)) * ((heightM * heightM) / weightKg))
    const wantIn = countPieces(load.inside)
    const wantOut = countPieces(load.outside)

    // Slide pieces across the frame's edge before adding or removing any.
    let spare = this.count(true) - wantIn.count
    let short = wantOut.count - this.count(false)
    while (spare > 0 && short > 0) {
      this.nearestEdge(true).inside = false
      spare--
      short--
    }
    while (spare < 0 && short < 0) {
      this.nearestEdge(false).inside = true
      spare++
      short++
    }
    this.fill(true, wantIn.count, near)
    this.fill(false, wantOut.count, near)
    this.cut(true, wantIn.part)
    this.cut(false, wantOut.part)
    this.restless = 200
  }

  /** The piece under a point, if any. */
  at(x: number, y: number, reach: number): Piece | undefined {
    return this.pieces.find((p) => Math.abs(p.drawX - x) < reach && Math.abs(p.drawY - y) < reach)
  }

  remove(piece: Piece) {
    this.pieces = this.pieces.filter((p) => p !== piece)
  }

  /** Move everything one frame on. Returns false once the mat has settled. */
  step(): boolean {
    if (this.restless <= 0) return false
    this.restless--
    const d = this.spacing
    const ps = this.pieces
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        // Two pieces pushed into the same corner need a nudge to come apart.
        if (ps[i].x === ps[j].x && ps[i].y === ps[j].y) {
          ps[j].x += (this.random() - 0.5) * d * 0.5
          ps[j].y += (this.random() - 0.5) * d * 0.5
        }
        const dx = ps[j].x - ps[i].x
        const dy = ps[j].y - ps[i].y
        const gap = dx * dx + dy * dy
        if (gap >= d * d || gap === 0) continue
        const dist = Math.sqrt(gap)
        const push = ((d - dist) / dist) * 0.24
        ps[i].x -= dx * push
        ps[i].y -= dy * push
        ps[j].x += dx * push
        ps[j].y += dy * push
      }
    }
    this.drawSide += (this.side - this.drawSide) * 0.28
    for (const p of ps) {
      this.keepIn(p)
      p.drawX += (p.x - p.drawX) * 0.3
      p.drawY += (p.y - p.drawY) * 0.3
      p.size += (1 - p.size) * 0.22
    }
    return true
  }

  /** Run to rest at once, for still pictures and reduced motion. */
  settle() {
    while (this.step());
    this.drawSide = this.side
    for (const p of this.pieces) {
      p.drawX = p.x
      p.drawY = p.y
      p.size = 1
    }
  }

  private count(inside: boolean) {
    return this.pieces.filter((p) => p.inside === inside).length
  }

  private nearestEdge(inside: boolean): Piece {
    const away = (p: Piece) => (inside ? FRAME - Math.max(p.x, p.y) : Math.max(p.x, p.y) - FRAME)
    return this.pieces.filter((p) => p.inside === inside).reduce((a, b) => (away(b) < away(a) ? b : a))
  }

  private fill(inside: boolean, want: number, near?: { x: number; y: number }) {
    let have = this.count(inside)
    while (have > want) {
      const own = this.pieces.filter((p) => p.inside === inside)
      this.remove(own[Math.floor(this.random() * own.length)])
      have--
    }
    while (have < want) {
      let x: number
      let y: number
      if (near && (near.x < FRAME && near.y < FRAME) === inside) {
        ;({ x, y } = near)
        near = undefined
      } else {
        const limit = inside ? Math.min(FRAME, this.side) : this.side
        do {
          x = this.random() * limit
          y = this.random() * limit
        } while (!inside && x < FRAME && y < FRAME)
      }
      const piece = { x, y, drawX: x, drawY: y, inside, part: 1, tilt: (this.random() - 0.5) * 0.5, size: 2.2 }
      this.keepIn(piece)
      this.pieces.push(piece)
      have++
    }
  }

  private cut(inside: boolean, part: number) {
    const own = this.pieces.filter((p) => p.inside === inside)
    const chosen = own.find((p) => p.part < 1) ?? own[own.length - 1]
    for (const p of own) p.part = p === chosen ? part : 1
  }

  private keepIn(p: Piece) {
    const wall = p.inside ? Math.min(FRAME, this.side) : this.side
    const strip = p.inside ? wall : this.side - FRAME
    const margin = Math.min(this.spacing * 0.42, strip / 2)
    p.x = Math.min(Math.max(p.x, margin), wall - margin)
    p.y = Math.min(Math.max(p.y, margin), wall - margin)
    if (!p.inside && p.x < FRAME + margin && p.y < FRAME + margin) {
      if (p.x > p.y) p.x = FRAME + margin
      else p.y = FRAME + margin
    }
  }
}
