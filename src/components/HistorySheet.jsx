import PegDot from './PegDot'
import { pegFor } from '../tracks'

const SKUNK = ['', ' · skunk', ' · double skunk']

// This game's scores, newest first, and the results of the games before it
export default function HistorySheet({ players, games, onPick, onClose }) {
  const entries = games[games.length - 1].entries
  const dot = i => <PegDot track={players[i].track} peg={pegFor(players[i].track, players.length)} />
  const finished = games.map((g, i) => ({ ...g, num: i + 1 })).filter(g => g.winner !== null)

  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <div className="sheet sheet-tall" role="dialog" aria-modal="true" aria-label="Scores">
        <div className="sheet-handle" />
        <h2 className="sheet-title">Scores</h2>
        <div className="history-scroll">
          <div className="section-label">Game {games.length} — tap a score to correct it</div>
          {entries.length === 0 && <p className="empty-note">Nothing pegged yet</p>}
          {entries.map((e, i) => (
            <button key={i} type="button" className={`history-row ${e.counted ? '' : 'history-unused'}`} onClick={() => onPick(i)}>
              {dot(e.player)}
              <span className="history-name">{players[e.player].name}</span>
              <span className="history-points">+{e.points}</span>
              <span className="history-total">{e.counted ? e.total : 'after the win'}</span>
            </button>
          )).reverse()}

          {finished.length > 0 && <div className="section-label">Finished games</div>}
          {finished.map(g => (
            <div key={g.num} className="history-row">
              {dot(g.winner)}
              <span className="history-name">Game {g.num}: {players[g.winner].name}{SKUNK[g.skunk]}</span>
              <span className="history-total">{g.totals.join('–')}</span>
            </div>
          ))}
        </div>
        <button type="button" className="btn-secondary sheet-cancel" onClick={onClose}>Close</button>
      </div>
    </>
  )
}
