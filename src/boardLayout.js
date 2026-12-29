// Geometry of the up-and-back board, drawn lying on its side. Each lane is a
// pair of rows: 30 holes out along one, 30 back along the other. Twice round
// is 120, and the 121st is the lane's finish hole at the home end. Games won
// are counted beside each player's score, not pegged.
// Blue is the top lane, green the middle and red the bottom.

export const HOLES = 121
export const LAP = 60
export const VIEW = { w: 720, h: 240 }

const PITCH = 20              // distance between holes
const GAP = 8                 // extra space after every fifth hole
const X_START = 24            // the first of the two start holes
const X_FIRST = X_START + 2 * PITCH + GAP
const X_FINISH = X_START + PITCH
const X_EDGE = 10             // where the painted stripes begin
const TURN = 12               // corner radius of the far turn

const ROW_SPACE = 38          // between a lane's two rows
const LANE_SPACE = 43         // between one lane and the next
const Y_TOP = 20

const column = c => X_FIRST + c * PITCH + Math.floor(c / 5) * GAP
const X_TURN = column(LAP / 2 - 1) + 14

// The way out is the row nearer the edge of the board (the lower one for green)
function rows(lane) {
  const top = Y_TOP + (2 - lane) * (ROW_SPACE + LANE_SPACE)
  return lane === 2 ? { out: top, back: top + ROW_SPACE } : { out: top + ROW_SPACE, back: top }
}

// Hole -1 and 0 are the start holes; 61 to 120 reuse the holes of 1 to 60
export function holeAt(n, lane) {
  const { out, back } = rows(lane)
  if (n <= 0) return { x: X_START + (n + 1) * PITCH, y: out }
  if (n >= HOLES) return { x: X_FINISH, y: back }
  const k = (n - 1) % LAP
  return k < LAP / 2 ? { x: column(k), y: out } : { x: column(LAP - 1 - k), y: back }
}

// The painted stripe under a lane's holes
export function lanePath(lane) {
  const { out, back } = rows(lane)
  const down = back > out ? 1 : -1
  const arc = (x, y) => `A ${TURN} ${TURN} 0 0 ${down === 1 ? 1 : 0} ${x} ${y}`
  return [
    `M ${X_EDGE} ${out}`,
    `H ${X_TURN - TURN}`,
    arc(X_TURN, out + down * TURN),
    `V ${back - down * TURN}`,
    arc(X_TURN - TURN, back),
    `H ${X_FINISH}`,
  ].join(' ')
}
