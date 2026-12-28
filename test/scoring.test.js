import test from 'node:test'
import assert from 'node:assert/strict'
import { LEGAL_SCORES, pegHoles, replayGame, replaySet } from '../src/scoring.js'
import { HOLES, holeAt } from '../src/boardLayout.js'

const s = (player, ...points) => points.map(p => ({ player, points: p }))
const win = player => s(player, 29, 29, 29, 29, 5)
const two = [{ name: 'A' }, { name: 'B' }]

test('legal scores leave out 0, 19, 25, 26 and 27', () => {
  assert.equal(LEGAL_SCORES.length, 25)
  for (const n of [0, 19, 25, 26, 27, 30]) assert.ok(!LEGAL_SCORES.includes(n))
})

test('a game stops at exactly 121 and ignores later scores', () => {
  const g = replayGame([...s(0, 29, 29, 29, 29, 12), ...s(1, 8)], 2)
  assert.deepEqual(g.totals, [121, 0])
  assert.equal(g.winner, 0)
  assert.equal(g.entries.at(-1).counted, false)
})

test('skunk lines: 91 is safe, 90 is a skunk, 61 is a skunk, 60 is a double', () => {
  const loser = (...pts) => replayGame([...s(1, ...pts), ...win(0)], 2).skunk
  assert.equal(loser(29, 29, 29, 4), 0)
  assert.equal(loser(29, 29, 29, 3), 1)
  assert.equal(loser(29, 29, 3), 1)
  assert.equal(loser(29, 29, 2), 2)
})

test('three players: one loser past the line prevents a skunk', () => {
  assert.equal(replayGame([...s(1, 29, 29, 29, 4), ...win(0)], 3).skunk, 0)
})

test('pegs leapfrog: only one peg moves per score', () => {
  let prev = pegHoles([-1, 0])
  const trail = [-1, 0]
  for (const t of [2, 10, 11, 25]) {
    trail.push(t)
    const now = pegHoles(trail)
    assert.equal(now.filter((h, i) => h !== prev[i]).length, 1)
    assert.equal(Math.max(...now), t)
    prev = now
  }
})

test('a set is first to six games, with skunks counting extra when chosen', () => {
  const play = (n, skunksCount) => replaySet({ players: two, skunksCount, games: Array(n).fill(win(0)) })
  assert.deepEqual(play(5, false).wins, [5, 0])
  assert.equal(play(5, false).winner, null)
  assert.equal(play(6, false).winner, 0)
  // shutouts are double skunks, worth 3 each
  assert.deepEqual(play(1, true).wins, [3, 0])
  assert.equal(play(2, true).winner, 0)
})

test('the board has 121 holes and no two overlap', () => {
  const pts = []
  for (let lane = 0; lane < 3; lane++) for (let n = -1; n < HOLES; n++) pts.push(holeAt(n, lane))
  let min = Infinity
  pts.forEach((a, i) => pts.slice(i + 1).forEach(b => { min = Math.min(min, Math.hypot(a.x - b.x, a.y - b.y)) }))
  assert.ok(min > 7, `closest holes are ${min} apart`)
  assert.deepEqual(holeAt(121, 0), holeAt(121, 2))
})
