// The three lanes, by index: 0 red (outside), 1 green, 2 blue (inside)
export const TRACKS = [
  { name: 'Red', color: '#b8342c' },
  { name: 'Green', color: '#2c7a4b' },
  { name: 'Blue', color: '#285f9f' },
]

// Which metal goes in each lane, by number of players
const PEGS = {
  2: ['black', 'silver', 'gold'],
  3: ['black', 'gold', 'silver'],
}
export const pegFor = (track, numPlayers) => PEGS[numPlayers][track]

// Lanes given to players 1, 2 (and 3) unless they choose otherwise. Always
// lists all three lanes, so the spare one is known.
export const defaultTracks = numPlayers => (numPlayers === 2 ? [0, 2, 1] : [0, 1, 2])
