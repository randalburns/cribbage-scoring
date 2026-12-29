import { memo } from 'react'
import { HOLES, VIEW, SKUNK_MARKS, gameHole, holeAt, lanePath } from '../boardLayout'
import { SET_LENGTH, pegHoles } from '../scoring'
import { TRACKS, pegFor } from '../tracks'

const LANES = [0, 1, 2]

// The wooden board itself never changes, only the pegs do
const Wood = memo(function Wood() {
  const finish = holeAt(HOLES, 0)
  return (
    <>
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#ead2a6" />
          <stop offset="0.5" stopColor="#e2c593" />
          <stop offset="1" stopColor="#d9b981" />
        </linearGradient>
        <radialGradient id="peg-silver" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#cdd2d6" />
          <stop offset="1" stopColor="#7f878d" />
        </radialGradient>
        <radialGradient id="peg-black" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#8a8a8a" />
          <stop offset="0.35" stopColor="#2c2c2c" />
          <stop offset="1" stopColor="#050505" />
        </radialGradient>
        <radialGradient id="peg-gold" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset="0.45" stopColor="#ecc04a" />
          <stop offset="1" stopColor="#a87a12" />
        </radialGradient>
      </defs>
      <rect x="1" y="1" width={VIEW.w - 2} height={VIEW.h - 2} rx="22" fill="url(#wood)" stroke="#b8935a" strokeWidth="2" />

      {LANES.map(lane => (
        <path key={lane} d={lanePath(lane)} fill="none" stroke={TRACKS[lane].color} strokeWidth="14" strokeLinejoin="round" />
      ))}

      {SKUNK_MARKS.map(m => (
        <g key={m.label}>
          <line x1={m.x1} x2={m.x2} y1={m.y} y2={m.y} stroke="#fff" strokeWidth="1.6" />
          <text x={m.side === 'left' ? m.x1 - 4 : m.x2 + 1} y={m.y + 4} textAnchor={m.side === 'left' ? 'end' : 'start'} className="board-text">{m.label}</text>
        </g>
      ))}

      <g fill="#241a12">
        {LANES.flatMap(lane => Array.from({ length: HOLES + 1 }, (_, i) => {
          const { x, y } = holeAt(i - 1, lane)
          return <circle key={`${lane}-${i}`} cx={x} cy={y} r="2.7" />
        }))}
      </g>

      <circle cx={finish.x} cy={finish.y} r="11" fill="#e2c593" stroke="#241a12" strokeWidth="1.5" />
      <circle cx={finish.x} cy={finish.y} r="3.6" fill="#241a12" />
      <text x={finish.x - 17} y={finish.y + 4} textAnchor="end" className="board-text">121</text>

      <text x={gameHole(0, 1).x} y={gameHole(0, 1).y - 20} textAnchor="middle" className="board-text">GAMES</text>
      {LANES.map(lane => (
        <g key={lane}>
          <line x1={gameHole(0, lane).x} y1={gameHole(0, lane).y} x2={gameHole(0, lane).x} y2={gameHole(SET_LENGTH - 1, lane).y}
            stroke={TRACKS[lane].color} strokeWidth="14" strokeLinecap="round" />
          {Array.from({ length: SET_LENGTH }, (_, n) => (
            <circle key={n} cx={gameHole(n, lane).x} cy={gameHole(n, lane).y} r="2.9" fill="#241a12" />
          ))}
        </g>
      ))}
    </>
  )
})

function Peg({ at, metal }) {
  return (
    <g className="peg" style={{ transform: `translate(${at.x}px, ${at.y}px)` }}>
      <circle cx="0.8" cy="1.4" r="6" fill="#000" opacity="0.35" />
      <circle r="5.6" fill={`url(#peg-${metal})`} stroke={metal === 'black' ? '#d8d8d8' : '#3a2c1c'} strokeWidth="0.9" />
    </g>
  )
}

// `sideways` turns the board a quarter turn, start at the top left
export default function Board({ players, trails, wins, sideways }) {
  const label = players.map((p, i) =>
    `${p.name} at ${Math.max(0, trails[i][trails[i].length - 1])}, ${wins[i]} games won`).join('; ')
  return (
    <svg className="board-svg" viewBox={sideways ? `0 0 ${VIEW.h} ${VIEW.w}` : `0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={label}>
      <g transform={sideways ? `rotate(90) translate(0 ${-VIEW.h})` : undefined}>
        <Wood />
        {players.map(({ track }, i) => (
          <g key={i}>
            {pegHoles(trails[i]).map((hole, k) => <Peg key={k} at={holeAt(hole, track)} metal={pegFor(track, players.length)} />)}
            {wins[i] > 0 && <Peg at={gameHole(Math.min(wins[i], SET_LENGTH) - 1, track)} metal={pegFor(track, players.length)} />}
          </g>
        ))}
      </g>
    </svg>
  )
}
