import { useState } from 'react'
import PegDot from './PegDot'
import { TRACKS, defaultTracks, pegFor } from '../tracks'

export default function Setup({ onStart, onBack }) {
  const [name, setName] = useState('')
  const [count, setCount] = useState(2)
  const [names, setNames] = useState(['', '', ''])
  // null until someone picks a lane, so the defaults follow the player count
  const [picked, setPicked] = useState(null)
  const tracks = picked ?? defaultTracks(count)

  // Taking a track someone else has swaps the two
  function pickTrack(player, track) {
    const other = tracks.indexOf(track)
    setPicked(tracks.map((t, i) => (i === player ? track : i === other ? tracks[player] : t)))
  }

  function handleStart(e) {
    e.preventDefault()
    onStart({
      name: name.trim() || `Set ${new Date().toLocaleDateString()}`,
      players: names.slice(0, count).map((n, i) => ({ name: n.trim() || `Player ${i + 1}`, track: tracks[i] })),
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
                  aria-label={`${t.name} lane, ${pegFor(track, count)} pegs`}
                  onClick={() => pickTrack(i, track)}><PegDot track={track} peg={pegFor(track, count)} /></button>
              ))}
            </div>
          </div>
        ))}

        <p className="field-hint">
          First to 6 games, winning by two; a 7th game wins outright. A skunk
          counts as two games and a double skunk wins the set.
        </p>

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
