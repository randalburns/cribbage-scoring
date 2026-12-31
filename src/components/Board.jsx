import { memo } from 'react'
import { HOLES, MARKS, VIEW, holeAt, lanePath } from '../boardLayout'
import { pegHoles } from '../scoring'
import { LANE_ORDER, TRACKS, pegFor } from '../tracks'

const LANES = [0, 1, 2]
// Both start holes, then every hole up to the finish
const TRACK_HOLES = Array.from({ length: HOLES + 1 }, (_, i) => i - 1)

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
      <rect x="1" y="1" width={VIEW.w - 2} height={VIEW.h - 2} rx="14" fill="url(#wood)" stroke="#b8935a" strokeWidth="2" />

      {LANES.map(lane => (
        <path key={lane} d={lanePath(lane)} fill="none" stroke={TRACKS[LANE_ORDER[lane]].color} strokeWidth="15" strokeLinejoin="round" />
      ))}
      <g fill="#241a12">
        {LANES.flatMap(lane => TRACK_HOLES.map(n => {
          const { x, y } = holeAt(n, lane)
          return <circle key={`${lane}-${n}`} cx={x} cy={y} r="3.4" />
        }))}
      </g>
      {MARKS.map(m => (
        <g key={m.hole}>
          {LANES.map(lane => {
            const { x, y } = holeAt(m.hole, lane)
            return <circle key={lane} cx={x} cy={y} r="5.4" fill="none" stroke="#fff" strokeWidth="1.3" />
          })}
          <text x={m.x} y={m.y + 3.6} textAnchor={m.anchor} className="board-text">{m.label}</text>
        </g>
      ))}
      <circle cx={finish.x} cy={finish.y} r="11.5" fill="#e2c593" stroke="#241a12" strokeWidth="1.5" />
      <circle cx={finish.x} cy={finish.y} r="3.8" fill="#241a12" />
    </>
  )
})

function Peg({ at, metal }) {
  return (
    <g className="peg" style={{ transform: `translate(${at.x}px, ${at.y}px)` }}>
      <circle cx="1" cy="1.8" r="7.9" fill="#000" opacity="0.35" />
      <circle r="7.4" fill={`url(#peg-${metal})`} stroke={metal === 'black' ? '#d8d8d8' : '#3a2c1c'} strokeWidth="1" />
    </g>
  )
}

export default function Board({ players, trails, wins }) {
  const label = players.map((p, i) =>
    `${p.name} at ${Math.max(0, trails[i][trails[i].length - 1])}, ${wins[i]} games won`).join('; ')
  return (
    <svg className="board-svg" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={label}>
      <Wood />
      {players.map(({ track }, i) => (
        <g key={i}>
          {pegHoles(trails[i]).map((hole, k) => <Peg key={k} at={holeAt(hole, TRACKS[track].lane)} metal={pegFor(track)} />)}
        </g>
      ))}
    </svg>
  )
}
