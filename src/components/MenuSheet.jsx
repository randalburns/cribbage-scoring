import { useEffect } from 'react'

// Everything about the set that isn't pegging: the list of scores, how many
// people are scoring, and the way out
export default function MenuSheet({ set, gameNumber, twoScorers, onScores, onToggle, onExit, onClose }) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="sheet-handle" />
        <div className="sheet-head">
          <h2 className="sheet-title"><span className="clip">{set.name}</span><span className="sheet-note">Game {gameNumber}</span></h2>
          <button type="button" className="btn-secondary" onClick={onClose}>Close</button>
        </div>
        <div className="menu-row">
          <button type="button" className="btn-secondary" onClick={onScores}>Scores</button>
          {onToggle && (
            <button type="button" className="btn-secondary" onClick={onToggle}>{twoScorers ? 'One scorer' : 'Two scorers'}</button>
          )}
          <button type="button" className="btn-secondary" onClick={onExit}>Exit</button>
        </div>
        {onToggle && (
          <p className="field-hint menu-hint">
            {twoScorers
              ? 'Two scorers: the far edge faces the player across the table.'
              : 'One scorer: both edges face you.'}
          </p>
        )}
      </div>
    </>
  )
}
