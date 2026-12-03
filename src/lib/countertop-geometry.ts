/** Geometry for the countertop sketch tool. Every measurement is in inches. */

/** A backsplash on one side of a piece. With no length set, it follows the open part of that side. */
export type Splash = { height: number; length?: number }
export type Piece = {
  id: string
  x: number
  y: number
  w: number
  h: number
  splash?: Partial<Record<Side, Splash>>
}
export type Rect = Omit<Piece, "id" | "splash">
export type Axis = "w" | "h"

export const MIN_INCHES = 1
export const MAX_INCHES = 480
const EPS = 0.01

const near = (a: number, b: number) => Math.abs(a - b) < EPS

/** Area covered by the pieces. Anywhere they overlap (like an L-shaped corner) counts once. */
export function coveredArea(pieces: Rect[]) {
  const xs = [...new Set(pieces.flatMap((p) => [p.x, p.x + p.w]))].sort((a, b) => a - b)
  const ys = [...new Set(pieces.flatMap((p) => [p.y, p.y + p.h]))].sort((a, b) => a - b)
  let area = 0
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2
      const cy = (ys[j] + ys[j + 1]) / 2
      if (pieces.some((p) => cx > p.x && cx < p.x + p.w && cy > p.y && cy < p.y + p.h)) {
        area += (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j])
      }
    }
  }
  return area
}

/** Square inches to square feet, rounded to one decimal place. */
export const toSqFt = (squareInches: number) => Math.round((squareInches / 144) * 10) / 10

export function overlaps(pieces: Rect[]): Rect[] {
  const out: Rect[] = []
  pieces.forEach((a, i) => {
    for (const b of pieces.slice(i + 1)) {
      const x = Math.max(a.x, b.x)
      const y = Math.max(a.y, b.y)
      const w = Math.min(a.x + a.w, b.x + b.w) - x
      const h = Math.min(a.y + a.h, b.y + b.h) - y
      if (w > EPS && h > EPS) out.push({ x, y, w, h })
    }
  })
  return out
}

const touches = (a: Rect, b: Rect) =>
  a.x <= b.x + b.w + EPS && b.x <= a.x + a.w + EPS && a.y <= b.y + b.h + EPS && b.y <= a.y + a.h + EPS

/** Keeps the whole sketch on the canvas after a piece grows past the top or left edge. */
function keepOnCanvas(pieces: Piece[]) {
  const dx = Math.max(0, -Math.min(...pieces.map((p) => p.x)))
  const dy = Math.max(0, -Math.min(...pieces.map((p) => p.y)))
  return dx || dy ? pieces.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })) : pieces
}

/**
 * Changes one dimension while keeping corners joined. Without this, shortening the back of a
 * U-shape would pull it away from the far leg and that corner would be counted twice.
 */
export function resizePiece(pieces: Piece[], id: string, axis: Axis, value: number): Piece[] {
  const target = pieces.find((p) => p.id === id)
  if (!target) return pieces
  const pos = axis === "w" ? "x" : "y"
  const start = target[pos]
  const end = start + target[axis]
  const delta = value - target[axis]

  const joined = pieces.filter((p) => p.id !== id && touches(target, p))
  const isAt = (p: Piece, edge: number) => near(p[pos], edge) || near(p[pos] + p[axis], edge)
  const atStart = joined.filter((p) => isAt(p, start))
  const atEnd = joined.filter((p) => isAt(p, end) && !atStart.includes(p))

  // Only the far edge is joined to something, so hold that edge still and grow the other way.
  if (atEnd.length && !atStart.length) {
    return keepOnCanvas(pieces.map((p) => (p.id === id ? { ...p, [axis]: value, [pos]: start - delta } : p)))
  }

  // Otherwise grow from the near edge, carrying along whatever is joined to the far edge.
  const carried = new Set(atEnd.map((p) => p.id))
  const fixed = new Set([id, ...atStart.map((p) => p.id)])
  const queue = [...atEnd]
  for (let p = queue.pop(); p; p = queue.pop()) {
    for (const q of pieces) {
      if (!fixed.has(q.id) && !carried.has(q.id) && touches(p, q)) {
        carried.add(q.id)
        queue.push(q)
      }
    }
  }
  return keepOnCanvas(
    pieces.map((p) => {
      if (p.id === id) return { ...p, [axis]: value }
      return carried.has(p.id) ? { ...p, [pos]: p[pos] + delta } : p
    })
  )
}

export type Side = "left" | "right" | "top" | "bottom"

export const MIN_DRAG_INCHES = 6

/**
 * Finds the pieces that go along when one edge is dragged. Pieces joined at that edge move with it.
 * A longer piece sharing that outside edge stretches instead, so its other corner stays joined.
 */
export function linkedToEdge(pieces: Piece[], id: string, side: Side) {
  const moved = new Set<string>()
  const stretched = new Set<string>()
  const target = pieces.find((p) => p.id === id)
  if (!target) return { moved, stretched }

  const axis: Axis = side === "left" || side === "right" ? "w" : "h"
  const pos = axis === "w" ? "x" : "y"
  const atEnd = side === "right" || side === "bottom"
  const edges = (p: Piece) => (atEnd ? [p[pos], p[pos] + p[axis]] : [p[pos] + p[axis], p[pos]])
  const [anchor, dragged] = edges(target)
  const fixed = new Set([id])
  const queue: Piece[] = []

  for (const p of pieces) {
    if (p.id === id || !touches(target, p)) continue
    const [back, front] = edges(p)
    const sharesFront = near(front, dragged)
    if (sharesFront && (atEnd ? back < anchor - EPS : back > anchor + EPS)) stretched.add(p.id)
    else if (near(back, anchor) || near(front, anchor)) fixed.add(p.id)
    else if (sharesFront || near(back, dragged)) queue.push(p)
  }
  queue.forEach((p) => moved.add(p.id))
  for (let p = queue.pop(); p; p = queue.pop()) {
    for (const q of pieces) {
      if (!fixed.has(q.id) && !stretched.has(q.id) && !moved.has(q.id) && touches(p, q)) {
        moved.add(q.id)
        queue.push(q)
      }
    }
  }
  return { moved, stretched }
}

/** Drags one edge of a piece to a new position. The opposite edge stays where it is. */
export function dragEdge(pieces: Piece[], id: string, side: Side, to: number): Piece[] {
  const target = pieces.find((p) => p.id === id)
  if (!target) return pieces
  const axis: Axis = side === "left" || side === "right" ? "w" : "h"
  const pos = axis === "w" ? "x" : "y"
  const atEnd = side === "right" || side === "bottom"
  const { moved, stretched } = linkedToEdge(pieces, id, side)
  const resized = pieces.filter((p) => p.id === id || stretched.has(p.id))
  const shifted = pieces.filter((p) => moved.has(p.id))

  // Work out how far the edge can go before a piece gets too small, too big or leaves the canvas.
  const canShrink = Math.max(0, target[axis] - MIN_DRAG_INCHES)
  const canGrow = Math.max(0, Math.min(...resized.map((p) => MAX_INCHES - p[axis])))
  const offCanvas = [...shifted, ...(atEnd ? [] : resized)].map((p) => -p[pos])
  const low = Math.max(atEnd ? -canShrink : -canGrow, ...offCanvas)
  const high = atEnd ? canGrow : canShrink
  const delta = Math.max(low, Math.min(high, to - (target[pos] + (atEnd ? target[axis] : 0))))

  return pieces.map((p) => {
    if (moved.has(p.id)) return { ...p, [pos]: p[pos] + delta }
    if (p.id !== id && !stretched.has(p.id)) return p
    return atEnd ? { ...p, [axis]: p[axis] + delta } : { ...p, [pos]: p[pos] + delta, [axis]: p[axis] - delta }
  })
}

export const SIDES: Side[] = ["top", "left", "right", "bottom"]

/** The parts of a side that aren't joined to another piece, as start/end positions along it. */
export function openSegments(pieces: Piece[], piece: Piece, side: Side): [number, number][] {
  const level = side === "top" || side === "bottom"
  const span = (p: Rect) => (level ? [p.x, p.x + p.w] : [p.y, p.y + p.h])
  const depth = (p: Rect) => (level ? [p.y, p.y + p.h] : [p.x, p.x + p.w])
  const [start, end] = span(piece)
  const outward = side === "top" || side === "left" ? -1 : 1
  // Look just past the edge to see whether another piece continues there.
  const probe = depth(piece)[outward < 0 ? 0 : 1] + outward * EPS * 2
  const blockers = pieces
    .filter((p) => p.id !== piece.id && probe > depth(p)[0] && probe < depth(p)[1])
    .map(span)
  const cuts = [start, end, ...blockers.flat().filter((n) => n > start && n < end)].sort((a, b) => a - b)

  const open: [number, number][] = []
  for (let i = 0; i < cuts.length - 1; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]]
    const middle = (a + b) / 2
    if (b - a < EPS || blockers.some(([from, to]) => middle > from && middle < to)) continue
    const last = open.at(-1)
    if (last && near(last[1], a)) last[1] = b
    else open.push([a, b])
  }
  return open
}

export type SplashRun = { id: string; side: Side; line: number; start: number; end: number; height: number }

/** Every stretch of backsplash. `line` is the wall it sits on. A typed length is centered on its side. */
export function splashRuns(pieces: Piece[]): SplashRun[] {
  return pieces.flatMap((p) =>
    SIDES.flatMap((side) => {
      const splash = p.splash?.[side]
      if (!splash) return []
      const level = side === "top" || side === "bottom"
      const line = { top: p.y, bottom: p.y + p.h, left: p.x, right: p.x + p.w }[side]
      const middle = level ? p.x + p.w / 2 : p.y + p.h / 2
      const segments: [number, number][] =
        splash.length === undefined
          ? openSegments(pieces, p, side)
          : [[middle - splash.length / 2, middle + splash.length / 2]]
      return segments.map(([start, end]) => ({ id: p.id, side, line, start, end, height: splash.height }))
    })
  )
}

/** Backsplash area. Where two overlap on the same wall, like at an L-shaped corner, it counts once. */
export function splashArea(runs: SplashRun[]) {
  const walls = new Map<string, Rect[]>()
  for (const r of runs) {
    const key = `${r.side} ${r.line.toFixed(2)}`
    walls.set(key, [...(walls.get(key) ?? []), { x: r.start, y: 0, w: r.end - r.start, h: r.height }])
  }
  return [...walls.values()].reduce((sum, rects) => sum + coveredArea(rects), 0)
}

/** Turns a piece a quarter turn clockwise, taking its backsplashes with it. */
export function rotatePiece(piece: Piece): Piece {
  const { top, right, bottom, left } = piece.splash ?? {}
  const turned = { right: top, bottom: right, left: bottom, top: left }
  const splash = Object.fromEntries(Object.entries(turned).filter(([, s]) => s)) as Piece["splash"]
  return { ...piece, w: piece.h, h: piece.w, splash }
}

export type Dimension = { id: string; axis: Axis; value: number; side: Side | "inside" }

/**
 * Picks a clear spot for every dimension: across on top and depth on the side when there's room,
 * otherwise the opposite side, otherwise inside the piece. `gap` is the room a label needs and
 * `minLength` is the shortest space its text fits in.
 */
export function placeDimensions(pieces: Piece[], gap: number, minLength: number): Dimension[] {
  const hits = (a: Rect, b: Rect) =>
    a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS
  const used: Piece[] = []

  return pieces
    .flatMap((p) => (["w", "h"] as const).map((axis) => ({ p, axis })))
    .sort((a, b) => b.p[b.axis] - a.p[a.axis]) // Long runs get the best spots.
    .map(({ p, axis }) => {
      const length = Math.max(minLength, p[axis])
      const x = p.x + (p.w - length) / 2
      const y = p.y + (p.h - length) / 2
      const spots: [Side, Rect][] =
        axis === "w"
          ? [
              ["top", { x, y: p.y - gap, w: length, h: gap }],
              ["bottom", { x, y: p.y + p.h, w: length, h: gap }],
            ]
          : [
              ["left", { x: p.x - gap, y, w: gap, h: length }],
              ["right", { x: p.x + p.w, y, w: gap, h: length }],
            ]
      // A piece's own two labels only meet at an empty corner, so they can't cover each other.
      const open = spots.find(([, spot]) => ![...used, ...pieces].some((q) => q.id !== p.id && hits(q, spot)))
      if (open) used.push({ id: p.id, ...open[1] })
      return { id: p.id, axis, value: p[axis], side: open ? open[0] : "inside" }
    })
}

/** Canvas size in inches: at least `minWidth` × 12 ft, with room left to drag pieces bigger. */
export function canvasSize(pieces: Rect[], minWidth = 240) {
  const fit = (min: number, edge: number) => Math.max(min, Math.ceil((edge + 36) / 12) * 12)
  return {
    w: fit(minWidth, Math.max(0, ...pieces.map((p) => p.x + p.w))),
    h: fit(144, Math.max(0, ...pieces.map((p) => p.y + p.h))),
  }
}

/** Reads 96, 25.5, 25 1/2, 8', 8' 6" or 8 ft 6 in. Returns inches, or null if it can't be used. */
export function parseInches(text: string): number | null {
  const s = text
    .trim()
    .toLowerCase()
    .replace(/[’′]/g, "'")
    .replace(/[”″]/g, '"')
    .replace(/\s*(feet|foot|ft\.?)/g, "'")
    .replace(/\s*(inches|inch|in\.?)/g, '"')
  const m = s.match(/^(?:(\d+(?:\.\d*)?)'\s*-?\s*)?(?:(?:(\d+)[\s-]+)?(\d+)\/(\d+)|(\d+\.?\d*|\.\d+))?\s*"?$/)
  if (!m) return null
  const [, feet, whole, top, bottom, plain] = m
  if (feet === undefined && top === undefined && plain === undefined) return null
  const inches =
    Number(feet ?? 0) * 12 + (top !== undefined ? Number(whole ?? 0) + Number(top) / Number(bottom) : Number(plain ?? 0))
  return Number.isFinite(inches) && inches >= MIN_INCHES && inches <= MAX_INCHES ? Number(inches.toFixed(4)) : null
}

/** Shows 25.5 as "25 1/2". Sizes that aren't an exact 1/16 stay as decimals. */
export function formatInches(n: number) {
  const sixteenths = Math.round(n * 16)
  if (Math.abs(n * 16 - sixteenths) > 0.002) return String(Number(n.toFixed(4)))
  const whole = Math.floor(sixteenths / 16)
  let top = sixteenths % 16
  let bottom = 16
  while (top && top % 2 === 0) {
    top /= 2
    bottom /= 2
  }
  if (!top) return String(whole)
  return whole ? `${whole} ${top}/${bottom}` : `${top}/${bottom}`
}
