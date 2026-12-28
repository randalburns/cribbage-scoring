import { useState } from 'react'
import PegDot from './PegDot'
import { replaySet } from '../scoring'
import { pegFor } from '../tracks'

const ICON = `${import.meta.env.BASE_URL}icon-192.png`

export default function Home({ sets, onNew, onOpen, onDelete }) {
  return (
    <div className="home">
      <header className="top-bar home-hero">
        <img className="home-icon" src={ICON} alt="" width="104" height="104" />
        <h1 className="home-title">Cribbage</h1>
      </header>
      <div className="home-body">
        <button className="btn-primary btn-lg" onClick={onNew}>+ New Set</button>
        {sets.length > 0 && <div className="section-label">Saved sets</div>}
        {sets.map(s => (
          <SetCard key={s.id} set={s} onOpen={() => onOpen(s.id)} onDelete={() => onDelete(s.id)} />
        ))}
      </div>
    </div>
  )
}

function SetCard({ set, onOpen, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const { games, wins, winner } = replaySet(set)
  const date = new Date(set.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <div className="set-card">
      <button className="set-open" onClick={onOpen}>
        <span className="set-name clip">{set.name}</span>
        <span className="set-players">
          {set.players.map((p, i) => (
            <span key={i} className="set-player"><PegDot track={p.track} peg={pegFor(p.track, set.players.length)} />{p.name} {wins[i]}</span>
          ))}
        </span>
        <span className="set-meta">{winner !== null ? `${set.players[winner].name} won` : `Game ${games.length}`} · {date}</span>
      </button>
      <div className="set-side">
        {confirming ? (
          <>
            <button className="mini mini-danger" onClick={onDelete}>Delete</button>
            <button className="mini" onClick={() => setConfirming(false)}>Keep</button>
          </>
        ) : (
          <>
            <span className={`badge ${winner !== null ? 'badge-done' : ''}`}>{winner !== null ? 'Done' : 'Active'}</span>
            <button className="set-delete" onClick={() => setConfirming(true)} aria-label={`Delete ${set.name}`}>×</button>
          </>
        )}
      </div>
    </div>
  )
}
