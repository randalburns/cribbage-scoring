import { useState } from 'react'
import PegDot from './PegDot'
import { SET_LENGTH } from '../scoring'
import { TRACKS } from '../tracks'

export default function Setup({ onStart, onBack }) {
  const [name, setName] = useState('')
  const [count, setCount] = useState(2)
  const [names, setNames] = useState(['', '', ''])
  // Track of each player; always holds all three, so choices never clash
  const [tracks, setTracks] = useState([0, 2, 1])
  const [skunksCount, setSkunksCount] = useState(true)

  // Taking a track someone else has swaps the two
  function pickTrack(player, track) {
    const other = tracks.indexOf(track)
    setTracks(tracks.map((t, i) => (i === player ? track : i === other ? tracks[player] : t)))
  }

  function handleStart(e) {
    e.preventDefault()
    onStart({
      name: name.trim() || `Set ${new Date().toLocaleDateString()}`,
      players: names.slice(0, count).map((n, i) => ({ name: n.trim() || `Player ${i + 1}`, track: tracks[i] })),
      skunksCount,
    })
  }

  return (
    <div className="setup">
      <header className="top-bar">
        <div className="bar-row">
          <button type="button" className="btn-ghost btn-exit" onClick={onBack}>← Back</button>
          <h1 className="bar-title">New Set</h1>
          <span />
        </div>
      </header>
      <form className="setup-form" onSubmit={handleStart}>
        <div>
          <label className="field-label" htmlFor="set-name">Set name</label>
          <input className="field-input" id="set-name" value={name} maxLength={40}
            onChange={e => setName(e.target.value)} placeholder="Optional" autoCapitalize="words" autoComplete="off" />
        </div>

        <Choice label="Players" value={count} onPick={setCount} options={[[2, '2'], [3, '3']]} />

        {Array.from({ length: count }, (_, i) => (
          <div key={i}>
            <label className="field-label" htmlFor={`player-${i}`}>Player {i + 1}</label>
            <div className="player-field">
              <input className="field-input" id={`player-${i}`} value={names[i]} maxLength={20}
                onChange={e => setNames(names.map((n, j) => (j === i ? e.target.value : n)))}
                placeholder="Name" autoCapitalize="words" autoComplete="off" />
              {TRACKS.map((t, track) => (
                <button key={t.name} type="button" aria-pressed={tracks[i] === track}
                  className={`track-pick ${tracks[i] === track ? 'track-picked' : ''}`}
                  aria-label={`${t.name} track, ${t.peg.toLowerCase()} pegs`}
                  onClick={() => pickTrack(i, track)}><PegDot track={track} /></button>
              ))}
            </div>
          </div>
        ))}

        <div>
          <Choice label="Skunks" value={skunksCount} onPick={setSkunksCount}
            options={[[true, 'Count extra'], [false, 'Count as one']]} />
          <p className="field-hint">
            First to {SET_LENGTH} games wins the set. {skunksCount
              ? 'A skunk counts as 2 games, a double skunk as 3.'
              : 'Every win counts as 1 game.'}
          </p>
        </div>

        <button type="submit" className="btn-primary btn-lg">Start</button>
      </form>
    </div>
  )
}

function Choice({ label, value, options, onPick }) {
  return (
    <div role="group" aria-label={label}>
      <div className="field-label">{label}</div>
      <div className="choice-row">
        {options.map(([v, text]) => (
          <button key={text} type="button" aria-pressed={value === v}
            className={`choice ${value === v ? 'chosen' : ''}`} onClick={() => onPick(v)}>{text}</button>
        ))}
      </div>
    </div>
  )
}
