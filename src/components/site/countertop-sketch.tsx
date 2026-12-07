import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { flushSync } from "react-dom"
import { Check, Pencil, RotateCw, Ruler, Trash2, Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { calculateEstimate, estimateSummary, estimateDisclaimer, programName } from "@/lib/estimate"
import { trackEvent, trackSketchStarted } from "@/lib/analytics"
import { ProgramSelector, AddOnOptions, EstimateBreakdown, EstimateNotes, useEstimate } from "./estimate-options"
import {
  canvasSize,
  coveredArea,
  dragEdge,
  formatInches,
  linkedToEdge,
  MAX_INCHES,
  MIN_INCHES,
  overlaps,
  openSegments,
  parseInches,
  placeDimensions,
  resizePiece,
  rotatePiece,
  SIDES,
  splashArea,
  splashRuns,
  toSqFt,
  type Axis,
  type Dimension,
  type Piece,
  type Rect,
  type Side,
  type Splash,
} from "@/lib/countertop-geometry"
import { cn } from "@/lib/utils"
import { useQuote } from "./quote-context"

const STORAGE_KEY = "dc-countertop-sketch-v1"
const MAX_PIECES = 20
const MIN_DRAWN = 6
const SNAP = 4
const MARGIN = 12
const FULL_HEIGHT = 20
const SPLASH_HEIGHTS = [4, 6, FULL_HEIGHT]
const SIDE_NAMES: Record<Side, string> = { top: "Top", left: "Left", right: "Right", bottom: "Bottom" }

// Screen sizes in pixels, so labels and handles stay readable at any zoom.
const EDGE_ROOM = 38
const LABEL_ROOM = 34
const HANDLES: { sides: Side[]; cursor: string }[] = [
  { sides: ["top"], cursor: "ns-resize" },
  { sides: ["bottom"], cursor: "ns-resize" },
  { sides: ["left"], cursor: "ew-resize" },
  { sides: ["right"], cursor: "ew-resize" },
  { sides: ["left", "top"], cursor: "nwse-resize" },
  { sides: ["right", "bottom"], cursor: "nwse-resize" },
  { sides: ["right", "top"], cursor: "nesw-resize" },
  { sides: ["left", "bottom"], cursor: "nesw-resize" },
]

// Starting sizes only; customers type over them. Corners overlap on purpose, so each
// wall can be measured at its full length. The shared corner is counted once.
const SHAPES: { name: string; rects: Rect[] }[] = [
  { name: "Straight", rects: [{ x: 0, y: 0, w: 96, h: 25.5 }] },
  { name: "L-shape", rects: [{ x: 0, y: 0, w: 120, h: 25.5 }, { x: 0, y: 0, w: 25.5, h: 96 }] },
  {
    name: "U-shape",
    rects: [
      { x: 0, y: 0, w: 120, h: 25.5 },
      { x: 0, y: 0, w: 25.5, h: 96 },
      { x: 94.5, y: 0, w: 25.5, h: 96 },
    ],
  },
  { name: "Island", rects: [{ x: 0, y: 0, w: 72, h: 36 }] },
  { name: "Vanity", rects: [{ x: 0, y: 0, w: 36, h: 22 }] },
]

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

const validInches = (n: unknown): n is number => typeof n === "number" && n >= MIN_INCHES && n <= MAX_INCHES

function readSplash(saved: Piece["splash"]): Piece["splash"] {
  const splash: Piece["splash"] = {}
  for (const side of SIDES) {
    const s = saved?.[side]
    if (s && validInches(s.height)) {
      splash[side] = { height: s.height, ...(validInches(s.length) && { length: s.length }) }
    }
  }
  return splash
}

function loadSaved(): Piece[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
    if (!Array.isArray(saved)) return []
    return saved
      .filter(
        (p) =>
          p &&
          [p.x, p.y, p.w, p.h].every(Number.isFinite) &&
          p.x >= 0 &&
          p.y >= 0 &&
          [p.w, p.h].every(validInches)
      )
      .slice(0, MAX_PIECES)
      .map(({ x, y, w, h, splash }) => ({ id: newId(), x, y, w, h, splash: readSplash(splash) }))
  } catch {
    return []
  }
}

/** Snaps a moving edge to another piece's edge when close, otherwise to the nearest `step`. */
function snapEdge(value: number, edges: number[], step: number, reach = SNAP) {
  const closest = edges.reduce<number | null>(
    (best, e) => (Math.abs(e - value) <= reach && (best === null || Math.abs(e - value) < Math.abs(best - value)) ? e : best),
    null
  )
  return closest ?? Math.round(value / step) * step
}

/** Snaps a moved piece by whichever of its two edges is closest to another piece. */
function snapMove(start: number, size: number, edges: number[]) {
  const options = edges.flatMap((e) => [e, e - size]).filter((s) => s >= 0 && Math.abs(s - start) <= SNAP)
  const best = options.sort((a, b) => Math.abs(a - start) - Math.abs(b - start))[0]
  return best ?? Math.max(0, Math.round(start))
}

function DimensionField({
  id,
  label,
  value,
  onStart,
  onValue,
}: {
  id: string
  label: string
  value: number
  onStart: () => void
  onValue: (n: number) => void
}) {
  // Holds what is being typed; null means show the saved measurement.
  const [draft, setDraft] = useState<string | null>(null)
  const invalid = draft !== null && parseInches(draft) === null

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-xs font-medium text-navy-900">{label}</label>
      <div className="relative mt-1">
        <Input
          id={id}
          value={draft ?? formatInches(value)}
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onFocus={(e) => {
            onStart()
            setDraft(formatInches(value))
            e.currentTarget.select()
          }}
          onChange={(e) => {
            // Autofill can change the value without focusing the box first.
            if (draft === null) onStart()
            setDraft(e.target.value)
            const inches = parseInches(e.target.value)
            if (inches !== null) onValue(inches)
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur()
          }}
          className="h-11 rounded-sm bg-white pr-8 tabular-nums"
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
          in
        </span>
      </div>
      {invalid && (
        <p id={`${id}-error`} className="mt-1 text-xs text-brand-red">
          Enter {MIN_INCHES}–{MAX_INCHES} inches. The total still uses {formatInches(value)}.
        </p>
      )}
    </div>
  )
}

/** A dimension line with arrowheads, like a shop drawing. `px` converts screen pixels to inches. */
function DimensionLine({
  piece,
  dimension,
  fontSize,
  px,
  active,
  disabled,
  onEdit,
}: {
  piece: Piece
  dimension: Dimension
  fontSize: number
  px: (n: number) => number
  active: boolean
  disabled: boolean
  onEdit: () => void
}) {
  const { axis, side, value } = dimension
  const text = `${formatInches(value)}″`
  const across = axis === "w"
  const textWidth = text.length * fontSize * 0.6 + px(8)
  const inside = side === "inside"
  // Short sides have no space to break the line, so the text sits beside it (or over it, inside a piece).
  const inline = value > textWidth + px(28)
  const out = side === "top" || side === "left" ? -1 : 1
  const lineOffset = px(inline ? 21 : 11)

  // Drawn left to right along the x axis, then turned for the depth.
  const half = value / 2
  const gap = inline ? textWidth / 2 : 0
  const arrow = Math.min(px(6), half / 2)
  const cx = piece.x + piece.w / 2
  const cy = piece.y + piece.h / 2
  const lineX = across || inside ? cx : (out < 0 ? piece.x : piece.x + piece.w) + out * lineOffset
  const lineY = !across || inside ? cy : (out < 0 ? piece.y : piece.y + piece.h) + out * lineOffset
  const textX = inline || across || inside ? lineX : lineX + out * px(14)
  const textY = inline || !across || inside ? lineY : lineY + out * px(12)
  const turnText = !across && (inline || !inside)
  const turn = turnText ? `rotate(-90 ${textX} ${textY})` : undefined

  return (
    <g
      data-dimension=""
      aria-hidden="true"
      onClick={onEdit}
      className={cn("cursor-text", disabled && "pointer-events-none", active ? "text-brand-red" : "text-navy-900")}
    >
      <g
        transform={`translate(${lineX} ${lineY})${across ? "" : " rotate(90)"}`}
        stroke="currentColor"
        strokeWidth={px(1)}
        className="pointer-events-none"
      >
        <path d={inline ? `M${-half} 0H${-gap}M${gap} 0H${half}` : `M${-half} 0H${half}`} fill="none" />
        <path
          d={`M${-half} 0l${arrow} ${-arrow / 2}v${arrow}zM${half} 0l${-arrow} ${-arrow / 2}v${arrow}z`}
          fill="currentColor"
          stroke="none"
        />
      </g>
      <rect
        x={textX - textWidth / 2}
        y={textY - px(11)}
        width={textWidth}
        height={px(22)}
        transform={turn}
        fill="transparent"
      />
      <text
        x={textX}
        y={textY}
        transform={turn}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fill="currentColor"
        strokeWidth={inside ? px(4) : 0}
        strokeLinejoin="round"
        className="stroke-navy-100 font-semibold [paint-order:stroke]"
      >
        {text}
      </text>
    </g>
  )
}

/** Lets the customer add a backsplash to any side of the selected piece. */
function SplashEditor({
  piece,
  lengths,
  openSides,
  onStart,
  onType,
  onSet,
}: {
  piece: Piece
  lengths: Record<Side, number>
  openSides: Side[]
  onStart: () => void
  onType: (side: Side, change: Partial<Splash>) => void
  onSet: (side: Side, splash: Splash | undefined) => void
}) {
  const chosen = SIDES.filter((side) => piece.splash?.[side])

  return (
    <div className="mt-4 border-t border-stone-200 pt-4">
      <h4 className="text-sm font-semibold text-navy-900">
        Backsplash <span className="font-normal text-muted-foreground">(optional)</span>
      </h4>
      <p className="mt-1 text-xs text-muted-foreground">Choose the sides of this countertop that need one.</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Backsplash sides">
        {SIDES.map((side) => {
          const on = Boolean(piece.splash?.[side])
          return (
            <Button
              key={side}
              variant="outline"
              aria-pressed={on}
              disabled={!on && !openSides.includes(side)}
              onClick={() => {
                // Start with the height already used on this piece, since most walls match.
                const height = chosen.length ? piece.splash?.[chosen[0]]?.height : undefined
                onSet(side, on ? undefined : { height: height ?? SPLASH_HEIGHTS[0] })
              }}
              className={cn(
                "h-11 rounded-sm",
                on ? "border-amber-800 bg-amber-800 text-white hover:bg-amber-900 hover:text-white" : "text-navy-900"
              )}
            >
              {on && <Check />} {SIDE_NAMES[side]}
            </Button>
          )
        })}
      </div>

      {chosen.map((side) => {
        const splash = piece.splash?.[side]
        if (!splash) return null
        const id = `splash-${piece.id}-${side}`
        return (
          <fieldset key={side} className="mt-3 min-w-0 rounded-sm border border-stone-200 bg-white p-3">
            <legend className="px-1 text-xs font-semibold text-amber-900">{SIDE_NAMES[side]} backsplash</legend>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label={`${SIDE_NAMES[side]} backsplash height`}>
              {SPLASH_HEIGHTS.map((height) => (
                <Button
                  key={height}
                  variant="outline"
                  aria-pressed={splash.height === height}
                  aria-label={`${height} inches${height === FULL_HEIGHT ? ", full height" : ""}`}
                  onClick={() => onSet(side, { ...splash, height })}
                  className={cn(
                    "h-11 rounded-sm px-1 text-xs whitespace-normal",
                    splash.height === height
                      ? "border-navy-800 bg-navy-800 text-white hover:bg-navy-900 hover:text-white"
                      : "text-navy-900"
                  )}
                >
                  {height}″{height === FULL_HEIGHT && " full height"}
                </Button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <DimensionField
                id={`${id}-height`}
                label="Height"
                value={splash.height}
                onStart={onStart}
                onValue={(height) => onType(side, { height })}
              />
              <DimensionField
                id={`${id}-length`}
                label="Length"
                value={lengths[side]}
                onStart={onStart}
                onValue={(length) => onType(side, { length })}
              />
            </div>
            {splash.length === undefined ? (
              <p className="mt-2 text-xs text-muted-foreground">
                {lengths[side] > 0
                  ? "Length follows the countertop. Type a different length if you need one."
                  : "This side is joined to another countertop, so nothing is added. Type a length to add one."}
              </p>
            ) : (
              <Button
                variant="link"
                onClick={() => onSet(side, { height: splash.height })}
                className="mt-1 h-11 px-0 text-xs"
              >
                Match countertop length
              </Button>
            )}
          </fieldset>
        )
      })}
    </div>
  )
}

type Gesture =
  | { kind: "draw"; pointerId: number; startX: number; startY: number }
  | { kind: "move"; pointerId: number; id: string; startX: number; startY: number; before: Piece[] }
  | { kind: "resize"; pointerId: number; id: string; sides: Side[]; startX: number; startY: number; before: Piece[] }

export function CountertopSketch() {
  const { openQuote } = useQuote()
  const { program, quantities, includeTemplate, includeInstallation } = useEstimate()
  const [pieces, setPieces] = useState<Piece[]>([])
  const [history, setHistory] = useState<Piece[][]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [drawMode, setDrawMode] = useState(false)
  const [draftRect, setDraftRect] = useState<Rect | null>(null)
  const [heldSize, setHeldSize] = useState<{ w: number; h: number } | null>(null)
  const [notice, setNotice] = useState("")
  const [loaded, setLoaded] = useState(false)
  const [canvasPx, setCanvasPx] = useState(640)

  const svgRef = useRef<SVGSVGElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const edit = useRef<{ before: Piece[]; recorded: boolean }>({ before: [], recorded: false })

  // Pages are pre-rendered, so the saved sketch is read only after the page loads.
  useEffect(() => {
    setPieces(loadSaved())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pieces))
    } catch {
      // Storage can be blocked (private browsing). The tool still works without it.
    }
  }, [pieces, loaded])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const observer = new ResizeObserver(([entry]) => setCanvasPx(entry.contentRect.width || 640))
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  // Hold the canvas size during a drag so the drawing doesn't rescale under the pointer.
  const size = heldSize ?? canvasSize(pieces, canvasPx < 480 ? 168 : 240)
  const pxPerInch = Math.max(1, canvasPx - EDGE_ROOM * 2) / size.w
  const px = (n: number) => n / pxPerInch
  const pad = px(EDGE_ROOM) // Keeps room for labels around the outside of the drawing.
  const view = { w: size.w + pad * 2, h: size.h + pad * 2 }
  const fontSize = Math.max(11, Math.min(14, canvasPx / 45)) / pxPerInch

  const area = coveredArea(pieces)
  const runs = splashRuns(pieces)
  const splashSqIn = splashArea(runs)
  const counterSqft = toSqFt(area)
  const splashSqft = toSqFt(splashSqIn)
  // Adds the rounded amounts, so the numbers customers see always add up.
  const sqft = Math.round((counterSqft + splashSqft) * 10) / 10
  const sharedSplashSqIn = runs.reduce((sum, r) => sum + (r.end - r.start) * r.height, 0) - splashSqIn
  const { total } = calculateEstimate(sqft, program, quantities, includeTemplate, includeInstallation)
  const shared = overlaps(pieces)
  const selected = pieces.find((p) => p.id === selectedId)
  const dimensions = placeDimensions(pieces, px(LABEL_ROOM), px(48))
  const sharedSqIn = pieces.reduce((sum, p) => sum + p.w * p.h, 0) - area

  // Finishes any typing first, so a later keystroke can't bring back an older sketch.
  const finishTyping = () => {
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
  }

  const remember = (before: Piece[]) => setHistory((h) => [...h.slice(-29), before])

  function commit(next: Piece[]) {
    finishTyping()
    remember(pieces)
    setPieces(next)
    setNotice("")
  }

  function addShape(rects: Rect[]) {
    trackSketchStarted()
    if (pieces.length + rects.length > MAX_PIECES) {
      setNotice(`This sketch can hold up to ${MAX_PIECES} pieces.`)
      return
    }
    // New shapes go below the current sketch so they never overlap it by accident.
    const top = pieces.length ? Math.max(...pieces.map((p) => p.y + p.h)) + MARGIN : MARGIN
    const added = rects.map((r) => ({ ...r, id: newId(), x: r.x + MARGIN, y: r.y + top }))
    commit([...pieces, ...added])
    setSelectedId(added[0].id)
    setDrawMode(false)
  }

  function undo() {
    const previous = history.at(-1)
    if (!previous) return
    finishTyping()
    setPieces(previous)
    setHistory(history.slice(0, -1))
    setNotice("")
  }

  function toInches(e: PointerEvent) {
    const matrix = svgRef.current?.getScreenCTM()
    if (!matrix) return null
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
    return { x: Math.max(0, Math.min(size.w, point.x)), y: Math.max(0, Math.min(size.h, point.y)) }
  }

  const xEdges = (except?: string) => pieces.filter((p) => p.id !== except).flatMap((p) => [p.x, p.x + p.w])
  const yEdges = (except?: string) => pieces.filter((p) => p.id !== except).flatMap((p) => [p.y, p.y + p.h])

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (gesture.current || e.button !== 0) return
    const point = toInches(e)
    if (!point) return
    if ((e.target as Element).closest("[data-dimension]")) return // Opens the size box instead.
    finishTyping()
    const handle = (e.target as Element).closest("[data-handle]")?.getAttribute("data-handle")
    const id = (e.target as Element).closest("[data-piece]")?.getAttribute("data-piece")
    const piece = drawMode ? undefined : pieces.find((p) => p.id === id)

    if (handle && selected && !drawMode) {
      const sides = handle.split(" ") as Side[]
      // Remember where on the handle it was grabbed so the edge doesn't jump.
      gesture.current = {
        kind: "resize",
        pointerId: e.pointerId,
        id: selected.id,
        sides,
        startX: point.x - (sides.includes("left") ? selected.x : selected.x + selected.w),
        startY: point.y - (sides.includes("top") ? selected.y : selected.y + selected.h),
        before: pieces,
      }
    } else if (piece) {
      setSelectedId(piece.id)
      gesture.current = {
        kind: "move",
        pointerId: e.pointerId,
        id: piece.id,
        startX: point.x - piece.x,
        startY: point.y - piece.y,
        before: pieces,
      }
    } else {
      setSelectedId(null)
      // Outside draw mode a finger on blank space scrolls the page; a mouse can always draw.
      if (e.pointerType === "touch" && !drawMode) return
      if (pieces.length >= MAX_PIECES) {
        setNotice(`This sketch can hold up to ${MAX_PIECES} pieces.`)
        return
      }
      gesture.current = {
        kind: "draw",
        pointerId: e.pointerId,
        startX: snapEdge(point.x, xEdges(), 3),
        startY: snapEdge(point.y, yEdges(), 3),
      }
    }
    trackSketchStarted()
    setNotice("")
    setHeldSize(size)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    const g = gesture.current
    if (!g || g.pointerId !== e.pointerId) return
    const point = toInches(e)
    if (!point) return

    if (g.kind === "draw") {
      const x = snapEdge(point.x, xEdges(), 3)
      const y = snapEdge(point.y, yEdges(), 3)
      setDraftRect({
        x: Math.min(g.startX, x),
        y: Math.min(g.startY, y),
        w: Math.abs(x - g.startX),
        h: Math.abs(y - g.startY),
      })
      return
    }
    if (g.kind === "resize") {
      let next = g.before
      for (const side of g.sides) {
        const sideways = side === "left" || side === "right"
        const { moved, stretched } = linkedToEdge(g.before, g.id, side)
        // Only line up with pieces that stay put; ones moving with this edge would hold it in place.
        const edges = g.before
          .filter((p) => p.id !== g.id && !moved.has(p.id) && !stretched.has(p.id))
          .flatMap((p) => (sideways ? [p.x, p.x + p.w] : [p.y, p.y + p.h]))
        const to = sideways ? point.x - g.startX : point.y - g.startY
        next = dragEdge(next, g.id, side, snapEdge(to, edges, 0.5, Math.min(2, px(6))))
      }
      setPieces(next)
      return
    }
    setPieces((current) =>
      current.map((p) =>
        p.id === g.id
          ? {
              ...p,
              x: snapMove(Math.max(0, point.x - g.startX), p.w, xEdges(p.id)),
              y: snapMove(Math.max(0, point.y - g.startY), p.h, yEdges(p.id)),
            }
          : p
      )
    )
  }

  function endGesture(e: PointerEvent<SVGSVGElement>, cancelled: boolean) {
    const g = gesture.current
    if (!g || g.pointerId !== e.pointerId) return
    gesture.current = null
    setHeldSize(null)
    setDraftRect(null)

    if (g.kind !== "draw") {
      const before = g.before.find((p) => p.id === g.id)
      const after = pieces.find((p) => p.id === g.id)
      if (cancelled) setPieces(g.before)
      else if (before && after && (["x", "y", "w", "h"] as const).some((k) => before[k] !== after[k])) remember(g.before)
      return
    }
    if (cancelled || !draftRect) return
    if (draftRect.w < MIN_DRAWN || draftRect.h < MIN_DRAWN) {
      setNotice("That piece was too small. Drag diagonally to draw its length and depth.")
      return
    }
    const piece = { id: newId(), ...draftRect }
    commit([...pieces, piece])
    setSelectedId(piece.id)
    setDrawMode(false)
  }

  function onPieceKey(e: KeyboardEvent, piece: Piece) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      setSelectedId(piece.id)
      return
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault()
      removePiece(piece.id)
      return
    }
    const step = e.shiftKey ? 12 : 1
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    setSelectedId(piece.id)
    commit(
      pieces.map((p) =>
        p.id === piece.id ? { ...p, x: Math.max(0, p.x + move[0]), y: Math.max(0, p.y + move[1]) } : p
      )
    )
  }

  function startEdit(id: string) {
    trackSketchStarted()
    setSelectedId(id)
    edit.current = { before: pieces, recorded: false }
  }

  // Shows the size box and focuses it in the same tap, which phones need to open the keyboard.
  function editDimension(id: string, axis: Axis) {
    flushSync(() => setSelectedId(id))
    document.getElementById(`piece-${id}-${axis}`)?.focus()
  }

  // Always resizes from the sketch as it was before typing began, so the "9" in "96" can't move anything for good.
  function applyTyping(change: (before: Piece[]) => Piece[]) {
    const { before, recorded } = edit.current
    if (!recorded) {
      remember(before)
      edit.current.recorded = true
    }
    setPieces(change(before))
  }

  const changeSize = (id: string, axis: Axis, inches: number) =>
    applyTyping((before) => resizePiece(before, id, axis, inches))

  const withSplash = (list: Piece[], id: string, side: Side, update: (current?: Splash) => Splash | undefined) =>
    list.map((p) => {
      if (p.id !== id) return p
      const { [side]: current, ...others } = p.splash ?? {}
      const next = update(current)
      return { ...p, splash: next ? { ...others, [side]: next } : others }
    })

  const splashLength = (id: string, side: Side) =>
    runs.filter((r) => r.id === id && r.side === side).reduce((sum, r) => sum + r.end - r.start, 0)

  function removePiece(id: string) {
    commit(pieces.filter((p) => p.id !== id))
    setSelectedId(null)
  }

  function requestQuote() {
    trackEvent("exact_price_clicked", { tool: "sketch", program })
    const list = pieces
      .map((p) => {
        const splashes = SIDES.flatMap((side) => {
          const splash = p.splash?.[side]
          const length = splashLength(p.id, side)
          return splash && length > 0
            ? `${side} ${formatInches(length)}" long x ${formatInches(splash.height)}" high`
            : []
        })
        const size = `${formatInches(p.w)}" x ${formatInches(p.h)}"`
        return splashes.length ? `${size} (backsplash: ${splashes.join(", ")})` : size
      })
      .join("; ")
    const corner =
      (sharedSqIn > 0.5 ? ` Countertop overlaps counted once (${(sharedSqIn / 144).toFixed(1)} sq ft).` : "") +
      (sharedSplashSqIn > 0.5
        ? ` Backsplash overlaps counted once (${(sharedSplashSqIn / 144).toFixed(1)} sq ft).`
        : "") +
      (splashSqIn > 0
        ? ` Countertops: ${counterSqft.toFixed(1)} sq ft. Backsplash: ${splashSqft.toFixed(1)} sq ft.`
        : "")
    openQuote({
      title: "Get my exact price",
      message: `Countertop sketch (across x down): ${list}.${corner} ${estimateSummary(sqft, program, quantities, includeTemplate, includeInstallation)}`,
    })
  }

  return (
    <div id="sketch" className="reveal grid scroll-mt-24 overflow-clip rounded-sm border border-stone-200 bg-white lg:grid-cols-[1.75fr_1fr]">
      <div className="min-w-0 p-4 sm:p-8">
        <p className="eyebrow flex items-center gap-2 text-brand-red">
          <Ruler className="size-4" /> Sketch &amp; measure
        </p>
        <h3 className="mt-3 font-heading text-3xl text-navy-900">Sketch your countertops.</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Start with a shape or draw your own, then drag the edges or type your sizes. Add a backsplash if you want one, and we'll work out the square footage.
        </p>

        <ProgramSelector tool="sketch" />

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Add a shape">
          {SHAPES.map((s) => (
            <Button
              key={s.name}
              variant="outline"
              onClick={() => addShape(s.rects)}
              aria-label={`Add ${s.name}`}
              className="h-11 rounded-sm px-3 text-navy-900"
            >
              {s.name}
            </Button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            aria-pressed={drawMode}
            onClick={() => {
              setDrawMode(!drawMode)
              setNotice("")
            }}
            className={cn("h-11 rounded-sm px-4", drawMode ? "bg-brand-red hover:bg-brand-red-dark" : "bg-navy-800")}
          >
            <Pencil /> {drawMode ? "Cancel drawing" : "Draw a piece"}
          </Button>
          <div className="ml-auto flex gap-1">
            <Button variant="ghost" onClick={undo} disabled={!history.length} className="h-11 rounded-sm px-3">
              <Undo2 /> Undo
            </Button>
            <Button
              variant="ghost"
              disabled={!pieces.length}
              onClick={() => {
                commit([])
                setSelectedId(null)
              }}
              className="h-11 rounded-sm px-3"
            >
              Clear
            </Button>
          </div>
        </div>

        <div
          className={cn(
            "relative mt-3 overflow-hidden rounded-sm border bg-stone-50",
            drawMode ? "border-brand-red ring-2 ring-brand-red/20" : "border-stone-200"
          )}
        >
          <svg
            ref={svgRef}
            viewBox={`${-pad} ${-pad} ${view.w} ${view.h}`}
            role="group"
            aria-label="Countertop sketch. Each grid square is one foot."
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endGesture(e, false)}
            onPointerCancel={(e) => endGesture(e, true)}
            className="block w-full cursor-crosshair select-none"
            style={{ aspectRatio: `${view.w} / ${view.h}`, touchAction: drawMode ? "none" : "pan-y" }}
          >
            <defs>
              <pattern id="sketch-grid" width="12" height="12" patternUnits="userSpaceOnUse">
                <path d="M12 0H0V12" className="fill-none stroke-stone-200" strokeWidth={1 / pxPerInch} />
              </pattern>
            </defs>
            <rect x={-pad} y={-pad} width={view.w} height={view.h} fill="url(#sketch-grid)" />

            {pieces.map((p) => {
              const active = p.id === selectedId
              return (
                <g
                  key={p.id}
                  data-piece={p.id}
                  tabIndex={0}
                  role="button"
                  aria-pressed={active}
                  aria-label={`Countertop, ${formatInches(p.w)} by ${formatInches(p.h)} inches. Arrow keys move it.`}
                  onKeyDown={(e) => onPieceKey(e, p)}
                  onFocus={() => { trackSketchStarted(); setSelectedId(p.id) }}
                  className={cn("outline-none", drawMode ? "cursor-crosshair" : "cursor-move")}
                  style={{ touchAction: "none" }}
                >
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    className={cn("fill-navy-100", active ? "stroke-brand-red" : "stroke-navy-800")}
                    strokeWidth={(active ? 3 : 1.5) / pxPerInch}
                  />
                </g>
              )
            })}

            {/* Overlaps are tinted so it's clear which area is only counted once. */}
            {shared.map((r, i) => (
              <rect
                key={i}
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                className="pointer-events-none fill-navy-600/20 stroke-navy-600"
                strokeWidth={1 / pxPerInch}
                strokeDasharray={`${4 / pxPerInch} ${3 / pxPerInch}`}
              />
            ))}

            {/* Backsplashes are drawn just outside the edge they sit on. */}
            {runs.map((r) => {
              const level = r.side === "top" || r.side === "bottom"
              const at = r.line + (r.side === "top" || r.side === "left" ? -1 : 1) * px(3)
              return (
                <path
                  key={`${r.id}-${r.side}-${r.start}`}
                  d={level ? `M${r.start} ${at}H${r.end}` : `M${at} ${r.start}V${r.end}`}
                  className="pointer-events-none fill-none stroke-amber-700"
                  strokeWidth={px(5)}
                />
              )
            })}

            {/* Handles sit under the labels, so a size can always be tapped. */}
            {selected &&
              !drawMode &&
              HANDLES.map(({ sides, cursor }) => {
                const { x, y, w, h } = selected
                const corner = sides.length === 2
                const sideways = sides.includes("left") || sides.includes("right")
                const upright = sides.includes("top") || sides.includes("bottom")
                const hx = sides.includes("left") ? x : sides.includes("right") ? x + w : x + w / 2
                const hy = sides.includes("top") ? y : sides.includes("bottom") ? y + h : y + h / 2
                // Mostly outside the piece, so there's still room inside to grab and move it.
                const outer = px(corner ? 16 : 13)
                const inner = Math.min(px(corner ? 14 : 10), Math.min(w, h) / 4)
                const x1 = sideways ? hx - (sides.includes("left") ? outer : inner) : x
                const y1 = upright ? hy - (sides.includes("top") ? outer : inner) : y
                const dot = px(corner ? 9 : 7)
                return (
                  <g key={sides.join(" ")} data-handle={sides.join(" ")} style={{ cursor, touchAction: "none" }}>
                    <rect
                      x={x1}
                      y={y1}
                      width={sideways ? outer + inner : w}
                      height={upright ? outer + inner : h}
                      fill="transparent"
                    />
                    <rect
                      x={hx - dot / 2}
                      y={hy - dot / 2}
                      width={dot}
                      height={dot}
                      className="fill-white stroke-brand-red"
                      strokeWidth={px(1.5)}
                    />
                  </g>
                )
              })}

            {dimensions.map((d) => {
              const piece = pieces.find((p) => p.id === d.id)
              return (
                piece && (
                  <DimensionLine
                    key={`${d.id}-${d.axis}`}
                    piece={piece}
                    dimension={d}
                    fontSize={fontSize}
                    px={px}
                    active={d.id === selectedId}
                    disabled={drawMode}
                    onEdit={() => editDimension(d.id, d.axis)}
                  />
                )
              )
            })}

            {/* Height tags sit a quarter of the way along, clear of the handles and the size. */}
            {runs.map((r) => {
              const text = `${formatInches(r.height)}″`
              const width = text.length * fontSize * 0.6 + px(8)
              const height = fontSize + px(3)
              const level = r.side === "top" || r.side === "bottom"
              if (r.end - r.start < Math.max(px(72), (level ? width : height) * 2)) return null
              const along = r.start + (r.end - r.start) / 4
              const x = level ? along : r.line
              const y = level ? r.line : along
              return (
                <g key={`${r.id}-${r.side}-${r.start}`} aria-hidden="true" className="pointer-events-none">
                  <rect
                    x={x - width / 2}
                    y={y - height / 2}
                    width={width}
                    height={height}
                    rx={px(3)}
                    className="fill-amber-800"
                  />
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSize * 0.9}
                    className="fill-white font-semibold"
                  >
                    {text}
                  </text>
                </g>
              )
            })}

            {draftRect && (
              <g className="pointer-events-none">
                <rect
                  x={draftRect.x}
                  y={draftRect.y}
                  width={draftRect.w}
                  height={draftRect.h}
                  className="fill-brand-red/10 stroke-brand-red"
                  strokeWidth={2 / pxPerInch}
                />
                <text
                  x={draftRect.x + draftRect.w / 2}
                  y={draftRect.y + draftRect.h / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={fontSize}
                  className="fill-brand-red-dark font-semibold"
                >
                  {formatInches(draftRect.w)}″ × {formatInches(draftRect.h)}″
                </text>
              </g>
            )}
          </svg>

          {!pieces.length && !draftRect && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center text-sm font-medium text-navy-900">
              {drawMode ? (
                "Drag diagonally to draw a piece."
              ) : (
                <>
                  <span className="pointer-coarse:hidden">Pick a shape above, or drag here to draw.</span>
                  <span className="hidden pointer-coarse:inline">Pick a shape above, or tap “Draw a piece.”</span>
                </>
              )}
            </p>
          )}
        </div>

        <p className="mt-2 text-xs text-muted-foreground">
          Each square is 1 ft. Select a countertop, then drag its edges or corners to resize it. Drag the middle to move it. Tap a size to type it.
        </p>
        {runs.length > 0 && (
          <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span aria-hidden="true" className="h-1.5 w-6 shrink-0 bg-amber-700" /> Backsplash. Tags show its height.
          </p>
        )}
        <p role="status" className={cn("text-sm text-brand-red", notice && "mt-2")}>{notice}</p>

        {pieces.length > 0 && (
          <div className="mt-4 rounded-sm border border-stone-200 bg-stone-50 p-4">
            {selected ? (
              <div key={selected.id}>
              <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <DimensionField
                  id={`piece-${selected.id}-w`}
                  label="Across ↔"
                  value={selected.w}
                  onStart={() => startEdit(selected.id)}
                  onValue={(n) => changeSize(selected.id, "w", n)}
                />
                <DimensionField
                  id={`piece-${selected.id}-h`}
                  label="Down ↕"
                  value={selected.h}
                  onStart={() => startEdit(selected.id)}
                  onValue={(n) => changeSize(selected.id, "h", n)}
                />
                <div className="col-span-2 flex justify-end gap-1 sm:col-span-1 sm:pt-5">
                  <Button
                    variant="ghost"
                    onClick={() =>
                      commit(pieces.map((q) => (q.id === selected.id ? rotatePiece(q) : q)))
                    }
                    className="h-11 rounded-sm px-3"
                  >
                    <RotateCw /> Rotate
                  </Button>
                  <Button variant="ghost" onClick={() => removePiece(selected.id)} className="h-11 rounded-sm px-3">
                    <Trash2 /> Remove
                  </Button>
                </div>
              </div>
              <SplashEditor
                piece={selected}
                lengths={{
                  top: splashLength(selected.id, "top"),
                  left: splashLength(selected.id, "left"),
                  right: splashLength(selected.id, "right"),
                  bottom: splashLength(selected.id, "bottom"),
                }}
                openSides={SIDES.filter((side) => openSegments(pieces, selected, side).length > 0)}
                onStart={() => startEdit(selected.id)}
                onType={(side, change) =>
                  applyTyping((before) =>
                    withSplash(before, selected.id, side, (current) => current && { ...current, ...change })
                  )
                }
                onSet={(side, splash) => commit(withSplash(pieces, selected.id, side, () => splash))}
              />
              </div>
            ) : (
              <p className="text-sm text-navy-900">
                Select a countertop above to change its size, add a backsplash, rotate it or remove it.
              </p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              For corners, measure each wall's full length and overlap the pieces. The shaded overlap is counted once.
            </p>
          </div>
        )}
        <AddOnOptions tool="sketch" />
      </div>

      <div className="bg-navy-900 p-6 text-white sm:p-10">
        <div className="flex flex-col gap-8 lg:sticky lg:top-28">
          <div aria-live="polite" aria-atomic="true">
            <p className="eyebrow text-white/70">{splashSqIn > 0 ? "Total area" : "Total countertop area"}</p>
            <p className="mt-3 font-heading text-5xl tabular-nums md:text-6xl">
              {sqft.toFixed(1)} <span className="text-2xl">sq ft</span>
            </p>
            {splashSqIn > 0 && (
              <dl className="mt-4 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm tabular-nums">
                <dt className="text-white/75">Countertops</dt>
                <dd>{counterSqft.toFixed(1)} sq ft</dd>
                <dt className="text-white/75">Backsplash</dt>
                <dd>{splashSqft.toFixed(1)} sq ft</dd>
              </dl>
            )}
            {sharedSqIn > 0.5 && (
              <p className="mt-2 text-xs text-white/75">
                {(sharedSqIn / 144).toFixed(1)} sq ft of countertop overlap counted only once
              </p>
            )}
            {sharedSplashSqIn > 0.5 && (
              <p className="mt-2 text-xs text-white/75">
                {(sharedSplashSqIn / 144).toFixed(1)} sq ft of backsplash overlap counted only once
              </p>
            )}

            <div className="mt-8 border-t border-white/20 pt-6">
              <p className="eyebrow text-white/70">{programName(program)} estimate</p>
              <p className="mt-3 font-heading text-5xl tabular-nums">{usd(total)}</p>
              <EstimateBreakdown sqft={sqft} />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <p className="text-xs leading-relaxed text-white/75">
              {estimateDisclaimer(program, includeTemplate, includeInstallation)}
            </p>
            <EstimateNotes className="text-xs leading-relaxed text-white/75" />
            <Button
              disabled={!pieces.length}
              onClick={requestQuote}
              className="h-12 rounded-sm bg-brand-red text-xs font-semibold tracking-[0.2em] uppercase hover:bg-brand-red-dark"
            >
              Get my exact price
            </Button>
            <p className="text-xs text-white/75">Your sketch is saved in this browser, so you can come back to it.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
