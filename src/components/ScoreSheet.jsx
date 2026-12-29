import { useEffect, useState } from 'react'
import PegDot from './PegDot'
import { LEGAL_SCORES } from '../scoring'
import { pegFor } from '../tracks'

// Adding: one tap on a number pegs it and closes the sheet.
// Editing (when `entry` is given): change player or points, then save.
// `compact` is the short, wide form used when the phone lies on its side.
export default function ScoreSheet({ players, player, entry, compact, onSave, onDelete, onCancel }) {
  const [who, setWho] = useState(player)
  const [points, setPoints] = useState(entry ? entry.points : null)

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const title = entry ? 'Correct score' : `${players[who].name} pegs`

  return (
    <>
      <div className="sheet-overlay" onClick={onCancel} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <h2 className="sheet-title">{!entry && <PegDot track={players[who].track} peg={pegFor(players[who].track, players.length)} />}{title}</h2>
          {compact && <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>}
        </div>

        {entry && (
          <div className="choice-row">
            {players.map((p, i) => (
              <button key={i} type="button" aria-pressed={who === i}
                className={`choice track-${p.track} ${who === i ? 'chosen' : ''}`}
                onClick={() => setWho(i)}>{p.name}</button>
            ))}
          </div>
        )}

        <div className="score-pad">
          {LEGAL_SCORES.map(n => (
            <button key={n} type="button"
              className={`score-key ${points === n ? 'score-key-on' : ''}`}
              onClick={() => (entry ? setPoints(n) : onSave(who, n))}
            >{n}</button>
          ))}
        </div>

        {entry ? (
          <>
            <div className="sheet-actions">
              <button type="button" className="btn-danger" onClick={onDelete}>Delete</button>
              <button type="button" className="btn-primary" onClick={() => onSave(who, points)}>Save</button>
            </div>
            {!compact && <button type="button" className="btn-ghost sheet-cancel" onClick={onCancel}>Cancel</button>}
          </>
        ) : (
          !compact && <button type="button" className="btn-secondary sheet-cancel" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </>
  )
}
