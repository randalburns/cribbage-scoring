import { useCallback, useMemo, useState } from 'react'
import Board from './Board'
import HistorySheet from './HistorySheet'
import PegDot from './PegDot'
import ScoreSheet from './ScoreSheet'
import { replaySet } from '../scoring'
import { pegFor } from '../tracks'

// Scores that come up all the time during play, one tap each
const QUICK = [{ points: 1, text: 'Go' }, { points: 2, text: '2' }]

export default function Game({ set, onChange, onExit }) {
  const { players } = set
  // null, { type: 'add', player }, { type: 'history' } or { type: 'edit', idx }
  const [sheet, setSheet] = useState(null)
  const close = useCallback(() => setSheet(null), [])
  const backToHistory = useCallback(() => setSheet({ type: 'history' }), [])

  const result = useMemo(() => replaySet(set), [set])
  const { current, wins } = result
  const games = set.games.slice(0, result.games.length)
  const scores = games[games.length - 1]
  const over = current.winner !== null

  const setScores = next => onChange([...games.slice(0, -1), next])

  function add(player, points) {
    setScores([...scores, { player, points }])
    close()
  }

  function edit(player, points) {
    setScores(scores.map((s, i) => (i === sheet.idx ? { player, points } : s)))
    close()
  }

  function remove() {
    setScores(scores.filter((_, i) => i !== sheet.idx))
    close()
  }

  // On an unstarted game, undo steps back to the end of the one before
  const canUndo = scores.length > 0 || games.length > 1
  const undo = () => (scores.length > 0 ? setScores(scores.slice(0, -1)) : onChange(games.slice(0, -1)))

  const last = scores[scores.length - 1]

  return (
    <div className="game">
      <header className="top-bar">
        <div className="bar-row">
          <button className="btn-ghost btn-exit" onClick={onExit}>← Exit</button>
          <span className="bar-title">{set.name}</span>
          <span className="bar-note">Game {games.length}</span>
        </div>
      </header>

      <div className="board-area">
        <Board players={players} trails={current.trails} wins={wins} />
      </div>

      <div className="controls">
        {over && <Result set={set} result={result} />}

        <div className="player-row">
          {players.map((p, i) => (
            <div key={i} className={`player-card track-${p.track}`}>
              <button type="button" className="player-main" disabled={over}
                aria-label={`${p.name}, ${current.totals[i]} points, add score`}
                onClick={() => setSheet({ type: 'add', player: i })}>
                <span className="player-name">
                  <PegDot track={p.track} peg={pegFor(p.track, players.length)} /><span className="clip">{p.name}</span>
                </span>
                <span className="player-score">
                  {current.totals[i]}
                  {last?.player === i && <span className="player-last">+{last.points}</span>}
                </span>
                <span className="player-games">{wins[i]} {wins[i] === 1 ? 'game' : 'games'}</span>
              </button>
              <div className="quick-row">
                {QUICK.map(q => (
                  <button key={q.points} type="button" className="quick" disabled={over}
                    aria-label={`${p.name} pegs ${q.points}`} onClick={() => add(i, q.points)}>{q.text}</button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="action-row">
          <button className="btn-secondary" disabled={!canUndo} onClick={undo}>Undo</button>
          <button className="btn-secondary" onClick={backToHistory}>Scores</button>
          {over && (result.winner === null
            ? <button className="btn-primary" onClick={() => onChange([...games, []])}>Next Game</button>
            : <button className="btn-primary" onClick={onExit}>Done</button>)}
        </div>
      </div>

      {sheet?.type === 'add' && (
        <ScoreSheet players={players} player={sheet.player} onSave={add} onCancel={close} />
      )}
      {sheet?.type === 'history' && (
        <HistorySheet players={players} games={result.games} onPick={idx => setSheet({ type: 'edit', idx })} onClose={close} />
      )}
      {sheet?.type === 'edit' && (
        <ScoreSheet players={players} player={scores[sheet.idx].player} entry={scores[sheet.idx]}
          onSave={edit} onDelete={remove} onCancel={backToHistory} />
      )}
    </div>
  )
}

function Result({ set, result }) {
  const { current } = result
  const name = set.players[current.winner].name
  const skunk = ['', 'skunk, worth 2', 'double skunk'][current.skunk]
  return (
    <div className="result" role="status">
      <strong>{result.winner !== null ? `${name} wins the set!` : `${name} wins the game`}</strong>
      {skunk && <span> · {skunk}</span>}
    </div>
  )
}
