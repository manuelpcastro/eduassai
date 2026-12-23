import type { ReactNode } from 'react'
import type { MaterialType } from './materials'

const card = (x: number, y: number, w = 20, h = 22) => (
  <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="3" className="thumb-card" />
)

const DRAWINGS: Record<MaterialType, ReactNode> = {
  agenda: [
    ...[8, 34, 60].map((y) => card(24, y)),
    <rect key="done" x="52" y="60" width="20" height="22" rx="3" className="thumb-done" />,
    <path key="arrow" d="M14 12v62m-4-5 4 6 4-6" className="thumb-line" />,
  ],
  firstThen: [
    <rect key="a" x="8" y="22" width="36" height="10" rx="3" className="thumb-now" />,
    <rect key="b" x="56" y="22" width="36" height="10" rx="3" className="thumb-then" />,
    card(8, 36, 36, 34),
    card(56, 36, 36, 34),
    <path key="arrow" d="M46 53h7m-3-3 4 3-4 3" className="thumb-line" />,
  ],
  workSystem: [
    ...[6, 29, 52, 75].map((x) => card(x, 10, 19, 24)),
    <circle key="c1" cx="15.5" cy="22" r="6" className="thumb-ink" />,
    <rect key="s1" x="33" y="16.5" width="11" height="11" className="thumb-ink" />,
    <path key="t1" d="M61.500 15l7 12h-14z" className="thumb-ink" />,
    <path key="n1" d="M79 22h10m-4-4 5 4-5 4" className="thumb-line" />,
    ...[6, 37, 68].map((x) => card(x, 50, 26, 32)),
    <circle key="c2" cx="19" cy="66" r="8" className="thumb-ink" />,
    <rect key="s2" x="43" y="59" width="14" height="14" className="thumb-ink" />,
    <path key="t2" d="M81 57l9 16H72z" className="thumb-ink" />,
  ],
  sequence: [
    ...[6, 29, 52, 75].map((x) => card(x, 32, 19, 26)),
    ...[1, 2, 3, 4].map((n) => (
      <text key={n} x={15.5 + (n - 1) * 23} y="50" className="thumb-text">
        {n}
      </text>
    )),
    <path key="arrow" d="M8 70h82m-5-4 6 4-6 4" className="thumb-line" />,
  ],
  labels: [
    card(16, 8, 68, 34),
    card(16, 48, 68, 34),
    <rect key="b1" x="16" y="8" width="68" height="8" rx="3" className="thumb-now" />,
    <rect key="b2" x="16" y="48" width="68" height="8" rx="3" className="thumb-then" />,
    <circle key="p1" cx="50" cy="27" r="6" className="thumb-ink" />,
    <circle key="p2" cx="50" cy="67" r="6" className="thumb-ink" />,
  ],
}

/** A small drawing of the printed sheet, so the type is recognised by its shape. */
export function MaterialThumb({ type }: { type: MaterialType }) {
  return (
    <svg className="material-thumb" viewBox="0 0 100 90" aria-hidden="true">
      {DRAWINGS[type]}
    </svg>
  )
}
