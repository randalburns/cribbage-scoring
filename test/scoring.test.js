import test from 'node:test'
import assert from 'node:assert/strict'
import { LEGAL_SCORES, pegHoles, replayGame, replaySet } from '../src/scoring.js'
import { HOLES, LAP, VIEW, holeAt } from '../src/boardLayout.js'
import { TRACKS, defaultTracks, pegFor } from '../src/tracks.js'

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

// Games ending 121-91, 121-80 and 121-0
const plain = p => [...s(1 - p, 29, 29, 29, 4), ...win(p)]
const skunk = p => [...s(1 - p, 29, 29, 22), ...win(p)]
const double = p => win(p)
const set = (...games) => replaySet({ players: two, games })
const alternate = n => Array.from({ length: n }, (_, i) => plain(i % 2))

test('six games win the set only with a lead of two', () => {
  assert.equal(set(...Array(5).fill(plain(0))).winner, null)
  assert.equal(set(...Array(6).fill(plain(0))).winner, 0)
  assert.equal(set(...alternate(8), plain(0), plain(0)).winner, 0)   // 6-4
  assert.equal(set(...alternate(10), plain(0)).winner, null)         // 6-5
})

test('a seventh game wins outright, from 6-5 or 6-6', () => {
  const at65 = [...alternate(10), plain(0)]
  assert.deepEqual(set(...at65, plain(0)).wins, [7, 5])
  assert.equal(set(...at65, plain(0)).winner, 0)
  assert.equal(set(...at65, plain(1)).winner, null)
  assert.equal(set(...at65, plain(1), plain(1)).winner, 1)
})

test('a skunk counts as two games', () => {
  assert.deepEqual(set(skunk(0)).wins, [2, 0])
  assert.equal(set(skunk(0), skunk(0), skunk(0)).winner, 0)
  assert.equal(set(...alternate(10), skunk(1)).winner, 1)            // 5-5 to 5-7
})

test('a double skunk ends the set, even from behind', () => {
  const r = set(plain(0), plain(0), plain(0), double(1), plain(0))
  assert.equal(r.winner, 1)
  assert.equal(r.games.length, 4)
})

test('default lanes and pegs', () => {
  const defaults = n => defaultTracks(n).slice(0, n).map(t => `${TRACKS[t].name} ${pegFor(t, n)}`)
  assert.deepEqual(defaults(2), ['Red black', 'Blue gold'])
  assert.deepEqual(defaults(3), ['Red black', 'Green gold', 'Blue silver'])
})

test('the board: no two holes overlap and all are on the wood', () => {
  const pts = []
  for (let lane = 0; lane < 3; lane++) {
    for (let n = -1; n <= LAP; n++) pts.push(holeAt(n, lane))
    pts.push(holeAt(HOLES, lane))
  }
  let min = Infinity
  pts.forEach((a, i) => pts.slice(i + 1).forEach(b => { min = Math.min(min, Math.hypot(a.x - b.x, a.y - b.y)) }))
  assert.ok(min >= 20, `closest holes are ${min} apart`)
  for (const p of pts) assert.ok(p.x > 12 && p.x < VIEW.w - 12 && p.y > 12 && p.y < VIEW.h - 12)
})

test('the board is up and back, twice round, then out', () => {
  for (let lane = 0; lane < 3; lane++) {
    assert.equal(holeAt(1, lane).y, holeAt(30, lane).y)
    assert.equal(holeAt(31, lane).y, holeAt(60, lane).y)
    assert.notEqual(holeAt(30, lane).y, holeAt(31, lane).y)
    assert.equal(holeAt(30, lane).x, holeAt(31, lane).x)
    assert.equal(holeAt(60, lane).x, holeAt(1, lane).x)
    for (let n = 1; n <= LAP; n++) assert.deepEqual(holeAt(n + LAP, lane), holeAt(n, lane))
    assert.equal(holeAt(121, lane).y, holeAt(120, lane).y)
    assert.ok(holeAt(121, lane).x < holeAt(120, lane).x)
  }
  // Red is nearest the near edge, blue nearest the far one
  assert.ok(holeAt(1, 0).y > holeAt(1, 1).y && holeAt(1, 1).y > holeAt(1, 2).y)
})
