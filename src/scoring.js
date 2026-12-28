// Cribbage: first to 121 wins the game; games are played in sets (see below).
// A game is stored only as its list of scores, [{ player, points }]; totals,
// peg positions and winners are always worked out from that list.

export const TARGET = 121
export const SET_LENGTH = 6   // also the number of game holes on the board
export const SKUNK_LINE = 90
export const DOUBLE_SKUNK_LINE = 60

// Every count a hand can be worth. 0 isn't pegged, and 19, 25, 26 and 27
// can't be made in cribbage.
export const LEGAL_SCORES = Array.from({ length: 29 }, (_, i) => i + 1)
  .filter(n => ![19, 25, 26, 27].includes(n))

export function replayGame(scores, numPlayers) {
  const totals = Array(numPlayers).fill(0)
  // Holes each player has pegged, starting with the two start holes
  const trails = Array.from({ length: numPlayers }, () => [-1, 0])
  let winner = null

  const entries = scores.map(({ player, points }) => {
    // After a correction, scores may be left over beyond the winning one
    if (winner !== null) return { player, points, total: null, counted: false }
    totals[player] = Math.min(totals[player] + points, TARGET)
    trails[player].push(totals[player])
    if (totals[player] === TARGET) winner = player
    return { player, points, total: totals[player], counted: true }
  })

  return { totals, trails, winner, entries, skunk: winner === null ? 0 : skunkLevel(totals, winner) }
}

// 0 = none, 1 = skunk, 2 = double skunk. With three players, both losers
// have to be behind the line.
function skunkLevel(totals, winner) {
  const best = Math.max(...totals.filter((_, i) => i !== winner))
  return best <= DOUBLE_SKUNK_LINE ? 2 : best <= SKUNK_LINE ? 1 : 0
}

// Two pegs leapfrog: each score lifts the back peg over the front one.
// Returns where each of the two pegs stands; a given peg only moves on every
// other score.
export function pegHoles(trail) {
  const front = trail.length - 1
  return front % 2 === 0
    ? [trail[front], trail[front - 1]]
    : [trail[front - 1], trail[front]]
}

// Games a win is worth: a skunk is two. A double skunk is pegged as two as
// well, but it also ends the set on the spot.
const worthOf = skunk => (skunk > 0 ? 2 : 1)

// Like a tennis set: six games with a lead of two, or seven outright.
function winsSet(wins, player) {
  const next = Math.max(...wins.filter((_, i) => i !== player))
  return wins[player] > SET_LENGTH || (wins[player] === SET_LENGTH && wins[player] - next >= 2)
}

// Works through a set's games up to the one that decides it; anything stored
// after that is left out.
export function replaySet({ games, players }) {
  const wins = Array(players.length).fill(0)
  const results = []
  let winner = null

  for (const scores of games) {
    const game = replayGame(scores, players.length)
    results.push(game)
    if (game.winner === null) continue
    wins[game.winner] += worthOf(game.skunk)
    if (game.skunk === 2 || winsSet(wins, game.winner)) {
      winner = game.winner
      break
    }
  }
  return { games: results, current: results[results.length - 1], wins, winner }
}
