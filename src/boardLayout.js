// Geometry of the board, drawn lying on its side. One continuous three-lane
// track of 120 holes and a finish: out along the top, back, out again and
// back along the bottom. Each turn carries three holes, 29-31, 59-61 and
// 89-91, so 30, 60 and 90 sit at the very end of the board and are marked.
// The lanes run side by side and sweep round each turn together, so the lane
// on the outside of one turn is inside the next.
// Lane 0 is the top row and the bottom row, lane 1 the middle of the three;
// tracks.js says which colour is painted on each.
// Games won are counted beside each player's score, not pegged.

export const HOLES = 121
export const VIEW = { w: 724, h: 268 }

const PITCH = 20              // distance between holes along a straight
const GAP = 8                 // extra space after every fifth hole
const LANE = 18               // distance between lanes
const TURN = 16               // radius of the inside lane's turn; its holes are this far apart
const INSET = 8               // from a straight's end hole to where it turns
const X_HOME = 22             // the first start hole, and the finish
const X_EDGE = 8              // where the painted stripes begin
const X_LEFT = 82             // where the straights meet the left-hand turn
const X_RIGHT = 658           // and the right-hand turns
const Y_FIRST = 32            // the middle lane of the top straight
const STRAIGHT_SPACE = 2 * (LANE + TURN)

// First and last hole of each straight; the holes between are on the turns
const STRAIGHTS = [[1, 28], [32, 58], [62, 88], [92, 120]]
const FINISH = { x: X_HOME, y: Y_FIRST + 3 * STRAIGHT_SPACE }

// How far along the track a hole is, with the gaps between fives
const along = n => (n - 1) * PITCH + Math.floor((n - 1) / 5) * GAP

// Height of a lane on straight 0 to 3; the lanes swap sides at every turn
const rowY = (straight, lane) =>
  Y_FIRST + straight * STRAIGHT_SPACE + (straight % 2 === 0 ? 1 : -1) * (lane - 1) * LANE

// Turn 1, 2 or 3 joins straight turn-1 to the one below it
const turnX = turn => (turn % 2 === 1 ? X_RIGHT : X_LEFT)
const outward = turn => (turn % 2 === 1 ? 1 : -1)

// Holes -1 and 0 are the start holes, 121 the finish that all lanes share
export function holeAt(n, lane) {
  if (n <= 0) return { x: X_HOME + (n + 1) * PITCH, y: rowY(0, lane) }
  if (n >= HOLES) return FINISH

  const turn = Math.round(n / 30)
  if (turn >= 1 && turn <= 3 && Math.abs(n - 30 * turn) <= 1) {
    const top = rowY(turn - 1, lane), bottom = rowY(turn, lane), r = (bottom - top) / 2
    const angle = (90 + 60 * (n - 30 * turn)) * Math.PI / 180
    return { x: turnX(turn) + outward(turn) * r * Math.sin(angle), y: (top + bottom) / 2 - r * Math.cos(angle) }
  }

  // Every straight has a hole just short of the right-hand turns
  const straight = STRAIGHTS.findIndex(([, last]) => n <= last)
  const [first, last] = STRAIGHTS[straight]
  const fromRight = straight % 2 === 0 ? along(last) - along(n) : along(n) - along(first)
  return { x: X_RIGHT - INSET - fromRight, y: rowY(straight, lane) }
}

// The painted stripe under a lane's holes
export function lanePath(lane) {
  const y = [0, 1, 2, 3].map(straight => rowY(straight, lane))
  const round = turn => {
    const r = (y[turn] - y[turn - 1]) / 2
    return `H ${turnX(turn)} A ${r} ${r} 0 0 ${turn % 2} ${turnX(turn)} ${y[turn]}`
  }
  return [
    `M ${X_EDGE} ${y[0]}`,
    round(1),
    round(2),
    round(3),
    `H ${holeAt(120, lane).x - 4}`,
    `L ${FINISH.x} ${FINISH.y}`,
  ].join(' ')
}

// The marked holes at the turns, labelled in the gap the track turns round
export const MARKS = [[30, '30'], [60, '60'], [90, 'S']].map(([hole, label]) => {
  const turn = hole / 30
  return {
    hole,
    label,
    x: turnX(turn) + outward(turn) * 3,
    y: Y_FIRST + (turn - 0.5) * STRAIGHT_SPACE,
    anchor: turn % 2 === 1 ? 'end' : 'start',
  }
})
