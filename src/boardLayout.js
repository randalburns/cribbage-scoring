// Geometry of the board, drawn lying on its side. One continuous three-lane
// track of four straights of 30 holes: out along the top (1-30), back
// (31-60), out again (61-90) and back along the bottom (91-120), then into
// the finish hole. The lanes run side by side and sweep round each turn
// together, so the lane on the outside of one turn is inside the next.
// Lane 0 is red, 1 green, 2 blue; red is the top row and the bottom row.
// Games won are counted beside each player's score, not pegged.

export const HOLES = 121
export const STRAIGHT = 30
export const VIEW = { w: 760, h: 250 }

const PITCH = 20              // distance between holes along a straight
const GAP = 8                 // extra space after every fifth hole
const LANE = 18               // distance between lanes
const TURN = 13               // radius of the inside lane's turn
const X_START = 22            // the first of the two start holes
const X_FIRST = X_START + 2 * PITCH + GAP
const X_EDGE = 8              // where the painted stripes begin
const Y_FIRST = 32            // the middle lane of the top straight
const STRAIGHT_SPACE = 2 * (LANE + TURN)

const column = c => X_FIRST + c * PITCH + Math.floor(c / 5) * GAP
// The straights run a little past their end holes before turning
const X_LEFT = column(0) - 6
const X_RIGHT = column(STRAIGHT - 1) + 6
const FINISH = { x: X_LEFT - 28, y: Y_FIRST + 3 * STRAIGHT_SPACE }

// Height of a lane on straight 0 to 3; the lanes swap sides at every turn
const rowY = (straight, lane) =>
  Y_FIRST + straight * STRAIGHT_SPACE + (straight % 2 === 0 ? 1 : -1) * (lane - 1) * LANE

// Holes -1 and 0 are the start holes, 121 the finish that all lanes share
export function holeAt(n, lane) {
  if (n <= 0) return { x: X_START + (n + 1) * PITCH, y: rowY(0, lane) }
  if (n >= HOLES) return FINISH
  const straight = Math.floor((n - 1) / STRAIGHT), k = (n - 1) % STRAIGHT
  return { x: column(straight % 2 === 0 ? k : STRAIGHT - 1 - k), y: rowY(straight, lane) }
}

// The painted stripe under a lane's holes
export function lanePath(lane) {
  const y = [0, 1, 2, 3].map(straight => rowY(straight, lane))
  const turn = (from, to, x) => {
    const r = (y[to] - y[from]) / 2
    return `H ${x} A ${r} ${r} 0 0 ${x === X_RIGHT ? 1 : 0} ${x} ${y[to]}`
  }
  return [
    `M ${X_EDGE} ${y[0]}`,
    turn(0, 1, X_RIGHT),
    turn(1, 2, X_LEFT),
    turn(2, 3, X_RIGHT),
    `H ${X_LEFT + 2}`,
    `L ${FINISH.x} ${FINISH.y}`,
  ].join(' ')
}
