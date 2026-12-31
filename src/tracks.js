// The three colours, by the number stored with each player. Each has its own
// metal of peg, and a lane of the board: 0 is the top and bottom rows, 1 the
// middle of the three, 2 the rows nearest the centre of the board.
export const TRACKS = [
  { name: 'Red', color: '#b8342c', lane: 0, peg: 'black' },
  { name: 'Green', color: '#2c7a4b', lane: 2, peg: 'gold' },
  { name: 'Blue', color: '#285f9f', lane: 1, peg: 'silver' },
]

// The colours in the order they lie across the board: red, blue, green
export const LANE_ORDER = TRACKS.map((_, i) => i).sort((a, b) => TRACKS[a].lane - TRACKS[b].lane)

export const pegFor = track => TRACKS[track].peg

// Colours given to players 1, 2 (and 3) unless they choose otherwise: red and
// green, the two outside lanes, then blue between them for a third player.
export const DEFAULT_TRACKS = [0, 1, 2]
