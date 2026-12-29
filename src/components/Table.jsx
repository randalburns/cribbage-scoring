import Board from './Board'
import PegDot from './PegDot'
import QuickButtons from './QuickButtons'
import Result from './Result'
import { pegFor } from '../tracks'

// Two scorers, two players: the phone, turned on its side, lies between them
// like a board on the table. Each long edge has the buttons of whoever sits there,
// and the far edge is upside down so it reads the right way up from across
// the table. Player 1 has the near edge, player 2 the far one.
export default function Table({ set, result, gameNumber, last, over, canUndo, add, undo, peg, showScores, next, onExit }) {
  const { players } = set
  const { current, wins } = result

  const strip = i => {
    const p = players[i]
    return (
      <div className={`strip ${i === 1 ? 'strip-far' : ''}`}>
        <div className={`strip-player track-${p.track}`}>
          <PegDot track={p.track} peg={pegFor(p.track, players.length)} />
          <span className="strip-who">
            <span className="clip">{p.name}</span>
            <span className="player-games">{wins[i]} {wins[i] === 1 ? 'game' : 'games'}</span>
          </span>
          <span className="strip-score" aria-label={`${p.name}, ${current.totals[i]} points`}>
            {current.totals[i]}
            {last?.player === i && <span className="player-last">+{last.points}</span>}
          </span>
          {!over && (
            <>
              <QuickButtons name={p.name} onAdd={points => add(i, points)} />
              <button type="button" className="quick quick-peg" aria-label={`${p.name}, add score`}
                onClick={() => peg(i, i === 1)}>Peg</button>
            </>
          )}
        </div>
        {over && <Result set={set} result={result} />}
        {over && (result.winner === null
          ? <button className="btn-primary" onClick={next}>Next Game</button>
          : <button className="btn-primary" onClick={onExit}>Done</button>)}
        <button className="btn-secondary" disabled={!canUndo} onClick={undo}>Undo</button>
      </div>
    )
  }

  return (
    <>
      {strip(1)}
      <div className="table-mid">
        <div className="table-end">
          <button className="btn-secondary" onClick={onExit}>← Exit</button>
        </div>
        <div className="board-area">
          <Board players={players} trails={current.trails} wins={wins} sideways />
        </div>
        <div className="table-end">
          <span className="table-note">Game {gameNumber}</span>
          <button className="btn-secondary" onClick={showScores}>Scores</button>
        </div>
      </div>
      {strip(0)}
    </>
  )
}
