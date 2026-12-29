import Board from './Board'
import PegDot from './PegDot'
import QuickButtons from './QuickButtons'
import Result from './Result'
import { pegFor } from '../tracks'

// The phone lies on its side like a board on the table. Player 1 has the
// near edge and everyone else the far edge. With two scorers the far edge is
// turned round, so it reads the right way up from across the table.
export default function Table({ set, result, last, over, canUndo, twoScorers, add, undo, peg, showMenu, next, onExit }) {
  const { players } = set
  const { current, wins } = result

  const card = (i, turned) => {
    const p = players[i]
    return (
      <div key={i} className={`strip-player track-${p.track}`}>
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
              onClick={() => peg(i, turned)}>Peg</button>
          </>
        )}
      </div>
    )
  }

  const strip = (seats, far) => {
    const turned = far && twoScorers
    // A lone scorer has everything that isn't a player's own on the near edge
    const tools = !far || twoScorers
    return (
      <div className={`strip ${turned ? 'strip-far' : ''} ${seats.length > 1 ? 'strip-shared' : ''}`}>
        {seats.map(i => card(i, turned))}
        {tools && over && <Result set={set} result={result} />}
        {tools && over && (result.winner === null
          ? <button className="btn-primary" onClick={next}>Next Game</button>
          : <button className="btn-primary" onClick={onExit}>Done</button>)}
        {tools && <button className="btn-secondary" disabled={!canUndo} onClick={undo}>Undo</button>}
        {tools && <button className="btn-secondary" onClick={() => showMenu(turned)}>Menu</button>}
      </div>
    )
  }

  return (
    <>
      {strip(players.slice(1).map((_, i) => i + 1), true)}
      <div className="board-area">
        <Board players={players} trails={current.trails} wins={wins} />
      </div>
      {strip([0], false)}
    </>
  )
}
