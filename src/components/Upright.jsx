import Board from './Board'
import PegDot from './PegDot'
import QuickButtons from './QuickButtons'
import Result from './Result'
import { pegFor } from '../tracks'

// One scorer: the phone upright, every player's buttons along the bottom
export default function Upright({ set, result, gameNumber, last, over, canUndo, add, undo, peg, showScores, next, onExit }) {
  const { players } = set
  const { current, wins } = result

  return (
    <>
      <header className="top-bar">
        <div className="bar-row">
          <button className="btn-ghost btn-exit" onClick={onExit}>← Exit</button>
          <span className="bar-title">{set.name}</span>
          <span className="bar-note">Game {gameNumber}</span>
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
                onClick={() => peg(i)}>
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
                <QuickButtons name={p.name} disabled={over} onAdd={points => add(i, points)} />
              </div>
            </div>
          ))}
        </div>

        <div className="action-row">
          <button className="btn-secondary" disabled={!canUndo} onClick={undo}>Undo</button>
          <button className="btn-secondary" onClick={showScores}>Scores</button>
          {over && (result.winner === null
            ? <button className="btn-primary" onClick={next}>Next Game</button>
            : <button className="btn-primary" onClick={onExit}>Done</button>)}
        </div>
      </div>
    </>
  )
}
