import { useCallback, useMemo, useState } from 'react'
import HistorySheet from './HistorySheet'
import MenuSheet from './MenuSheet'
import ScoreSheet from './ScoreSheet'
import Table from './Table'
import { replaySet } from '../scoring'
import { loadOneScorer, saveOneScorer } from '../storage'

export default function Game({ set, onChange, onExit }) {
  const { players } = set
  // null or { type, far }, where type is 'add' (with player), 'menu',
  // 'history' or 'edit' (with idx). A far sheet faces the far edge.
  const [sheet, setSheet] = useState(null)
  const close = useCallback(() => setSheet(null), [])
  const showScores = useCallback(() => setSheet(s => ({ type: 'history', far: s?.far })), [])

  // Two players each score for themselves, so the far edge faces the player
  // opposite, unless one of them chooses to score for both. A board only has
  // two sides, so three players always get one scorer.
  const [wantsOne, setWantsOne] = useState(loadOneScorer)
  const twoScorers = !wantsOne && players.length === 2
  function toggleScorers() {
    saveOneScorer(!wantsOne)
    setWantsOne(!wantsOne)
    close()
  }

  const result = useMemo(() => replaySet(set), [set])
  const { current } = result
  const games = set.games.slice(0, result.games.length)
  const scores = games[games.length - 1]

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

  const far = Boolean(sheet?.far) && twoScorers

  return (
    <div className="game">
      <Table
        set={set}
        result={result}
        last={scores[scores.length - 1]}
        over={current.winner !== null}
        // On an unstarted game, undo steps back to the end of the one before
        canUndo={scores.length > 0 || games.length > 1}
        twoScorers={twoScorers}
        add={add}
        undo={() => (scores.length > 0 ? setScores(scores.slice(0, -1)) : onChange(games.slice(0, -1)))}
        peg={(player, far) => setSheet({ type: 'add', player, far })}
        showMenu={far => setSheet({ type: 'menu', far })}
        next={() => onChange([...games, []])}
        onExit={onExit}
      />

      {sheet && (
        <div className={`facing ${far ? 'facing-far' : ''}`}>
          {sheet.type === 'add' && (
            <ScoreSheet players={players} player={sheet.player} onSave={add} onCancel={close} />
          )}
          {sheet.type === 'menu' && (
            <MenuSheet set={set} gameNumber={games.length} twoScorers={twoScorers}
              onScores={showScores} onToggle={players.length === 2 ? toggleScorers : null} onExit={onExit} onClose={close} />
          )}
          {sheet.type === 'history' && (
            <HistorySheet players={players} games={result.games}
              onPick={idx => setSheet({ type: 'edit', idx, far: sheet.far })} onClose={close} />
          )}
          {sheet.type === 'edit' && (
            <ScoreSheet players={players} player={scores[sheet.idx].player} entry={scores[sheet.idx]}
              onSave={edit} onDelete={remove} onCancel={showScores} />
          )}
        </div>
      )}
    </div>
  )
}
