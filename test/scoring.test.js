import test from 'node:test'
import assert from 'node:assert/strict'
import { LEGAL_SCORES, pegHoles, replayGame, replaySet } from '../src/scoring.js'
import { HOLES, VIEW, holeAt } from '../src/boardLayout.js'
import { DEFAULT_TRACKS, LANE_ORDER, TRACKS, pegFor } from '../src/tracks.js'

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

test('lanes, pegs and defaults', () => {
  const named = tracks => tracks.map(t => `${TRACKS[t].name} ${pegFor(t)}`)
  // Across the board, with blue in the middle
  assert.deepEqual(named(LANE_ORDER), ['Red black', 'Blue silver', 'Green gold'])
  assert.deepEqual(LANE_ORDER.map(t => TRACKS[t].lane), [0, 1, 2])
  // Two players get the lanes either side of blue; a third gets blue
  assert.deepEqual(named(DEFAULT_TRACKS), ['Red black', 'Green gold', 'Blue silver'])
})

test('the board: 121 holes a lane, none overlapping, all on the wood', () => {
  const pts = [holeAt(HOLES, 0)]
  for (let lane = 0; lane < 3; lane++) for (let n = -1; n < HOLES; n++) pts.push(holeAt(n, lane))
  let min = Infinity
  pts.forEach((a, i) => pts.slice(i + 1).forEach(b => { min = Math.min(min, Math.hypot(a.x - b.x, a.y - b.y)) }))
  // Pegs are just under 15 across
  assert.ok(min > 15.9, `closest holes are ${min} apart`)
  for (const p of pts) assert.ok(p.x > 12 && p.x < VIEW.w - 12 && p.y > 12 && p.y < VIEW.h - 12)
})

test('the board runs out, back, out and back, with three holes on each turn', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`)
  for (let lane = 0; lane < 3; lane++) {
    const y = n => holeAt(n, lane).y, x = n => holeAt(n, lane).x
    // Four straights, each lower than the last, running out, back, out, back
    for (const [first, last] of [[1, 28], [32, 58], [62, 88], [92, 120]]) {
      for (let n = first; n < last; n++) {
        assert.equal(y(n + 1), y(first))
        assert.ok(first % 60 < 32 ? x(n + 1) > x(n) : x(n + 1) < x(n))
        assert.equal(Math.abs(x(n + 1) - x(n)), n % 5 === 0 ? 28 : 20)
      }
    }
    assert.equal(y(0), y(1))
    // 30, 60 and 90 are at the very end of the board, a hole either side
    for (const mid of [30, 60, 90]) {
      near(x(mid - 1), x(mid + 1))
      near(y(mid), (y(mid - 2) + y(mid + 2)) / 2)
      near(y(mid), (y(mid - 1) + y(mid + 1)) / 2)
      assert.equal(x(mid - 2), x(mid + 2))
      assert.ok(y(mid - 2) < y(mid - 1) && y(mid + 1) < y(mid + 2))
      const out = mid === 60 ? -1 : 1
      assert.ok(out * x(mid) > out * x(mid - 1) && out * x(mid - 1) > out * x(mid - 2))
    }
    assert.deepEqual(holeAt(121, lane), holeAt(121, 0))
    assert.ok(x(121) < x(120))
  }
  // The lanes turn together: lane 0 is outside the first turn, inside the second
  assert.ok(holeAt(30, 0).x > holeAt(30, 1).x && holeAt(30, 1).x > holeAt(30, 2).x)
  assert.ok(holeAt(60, 0).x > holeAt(60, 1).x && holeAt(60, 1).x > holeAt(60, 2).x)
  assert.ok(holeAt(90, 0).x > holeAt(90, 1).x && holeAt(90, 1).x > holeAt(90, 2).x)
})
