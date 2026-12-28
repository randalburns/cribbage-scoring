// Geometry of the three-lane board. One continuous track: up the left side
// (1-30), around the top (31-55), down the right (56-85), around the small
// bottom turn (86-90), up the middle (91-120) and out at 121.
// Lane 0 (red) is on the outside, 1 (green) in the middle, 2 (blue) inside.

export const HOLES = 121
export const VIEW = { w: 340, h: 592 }

const LANE = 16               // distance between lanes
const PITCH = 10.5            // distance between holes
const GAP = 5                 // extra space after every fifth hole
const X_LEFT = 38, X_RIGHT = 294, X_MID = 230
const Y_TOP = 176
const Y_BOTTOM = Y_TOP + 29 * PITCH + 5 * GAP
const FINISH = { x: X_MID, y: Y_TOP - 26 }

const TOP = { x: (X_LEFT + X_RIGHT) / 2, r: (X_RIGHT - X_LEFT) / 2 }
const TURN = { x: (X_MID + X_RIGHT) / 2, r: (X_RIGHT - X_MID) / 2 }

const along = i => i * PITCH + Math.floor(i / 5) * GAP
const out = lane => (1 - lane) * LANE   // outward offset from the green lane

export function holeAt(n, lane) {
  const o = out(lane)
  if (n <= 0) return { x: X_LEFT - o, y: Y_BOTTOM + 19 - n * PITCH }
  if (n <= 30) return { x: X_LEFT - o, y: Y_BOTTOM - along(n - 1) }
  if (n <= 55) {
    const k = n - 31
    const a = Math.PI * (k + Math.floor(k / 5) * 0.5 + 1) / 28
    return { x: TOP.x - (TOP.r + o) * Math.cos(a), y: Y_TOP - (TOP.r + o) * Math.sin(a) }
  }
  if (n <= 85) return { x: X_RIGHT + o, y: Y_TOP + along(n - 56) }
  if (n <= 90) {
    const a = Math.PI * (n - 85) / 6
    return { x: TURN.x + (TURN.r + o) * Math.cos(a), y: Y_BOTTOM + (TURN.r + o) * Math.sin(a) }
  }
  if (n <= 120) return { x: X_MID - o, y: Y_BOTTOM - along(n - 91) }
  return FINISH
}

// The painted stripe under a lane's holes
export function lanePath(lane) {
  const o = out(lane)
  const R = TOP.r + o, r = TURN.r + o
  return [
    `M ${X_LEFT - o} ${Y_BOTTOM + 36}`,
    `V ${Y_TOP}`,
    `A ${R} ${R} 0 0 1 ${X_RIGHT + o} ${Y_TOP}`,
    `V ${Y_BOTTOM}`,
    `A ${r} ${r} 0 0 1 ${X_MID - o} ${Y_BOTTOM}`,
    `V ${Y_TOP - 6}`,
    `L ${FINISH.x} ${FINISH.y}`,
  ].join(' ')
}

// Holes for the third peg, which counts games won
export const gameHole = (n, lane) => ({ x: 100 + lane * 34, y: Y_TOP + 78 + n * 24 })

const half = LANE * 1.5 + 2
const doubleY = (holeAt(60, 1).y + holeAt(61, 1).y) / 2
export const SKUNK_MARKS = [
  { label: 'S', x1: X_MID - half, x2: X_MID + half, y: Y_BOTTOM + 4, side: 'left' },
  { label: 'SS', x1: X_RIGHT - half, x2: X_RIGHT + half, y: doubleY, side: 'right' },
]
