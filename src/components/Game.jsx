import { useCallback, useMemo, useState, useSyncExternalStore } from 'react'
import HistorySheet from './HistorySheet'
import ScoreSheet from './ScoreSheet'
import Table from './Table'
import Upright from './Upright'
import { replaySet } from '../scoring'

// Turning the phone on its side picks the two-scorer board. A phone laid flat
// keeps whichever way its screen was last turned.
const sideways = window.matchMedia('(orientation: landscape)')
function watchSideways(onChange) {
  sideways.addEventListener('change', onChange)
  return () => sideways.removeEventListener('change', onChange)
}
const isSideways = () => sideways.matches

export default function Game({ set, onChange, onExit }) {
  const { players } = set
  // null, { type: 'add', player, far }, { type: 'history' } or { type: 'edit', idx }
  const [sheet, setSheet] = useState(null)
  const close = useCallback(() => setSheet(null), [])
  const backToHistory = useCallback(() => setSheet({ type: 'history' }), [])

  // One scorer with the phone upright, or two with it lying between them.
  // A board on its side only has two sides, so three players stay upright.
  const twoSided = useSyncExternalStore(watchSideways, isSideways) && players.length === 2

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

  const Layout = twoSided ? Table : Upright
  // With two scorers, a sheet opened from the far side faces that side
  const facing = content => (twoSided
    ? <div className={`facing ${sheet.far ? 'facing-far' : ''}`}>{content}</div>
    : content)

  return (
    <div className={twoSided ? 'game table' : 'game'}>
      <Layout
        set={set}
        result={result}
        gameNumber={games.length}
        last={scores[scores.length - 1]}
        over={current.winner !== null}
        // On an unstarted game, undo steps back to the end of the one before
        canUndo={scores.length > 0 || games.length > 1}
        add={add}
        undo={() => (scores.length > 0 ? setScores(scores.slice(0, -1)) : onChange(games.slice(0, -1)))}
        peg={(player, far = false) => setSheet({ type: 'add', player, far })}
        showScores={backToHistory}
        next={() => onChange([...games, []])}
        onExit={onExit}
      />

      {sheet?.type === 'add' && facing(
        <ScoreSheet players={players} player={sheet.player} compact={twoSided} onSave={add} onCancel={close} />
      )}
      {sheet?.type === 'history' && facing(
        <HistorySheet players={players} games={result.games} onPick={idx => setSheet({ type: 'edit', idx })} onClose={close} />
      )}
      {sheet?.type === 'edit' && facing(
        <ScoreSheet players={players} player={scores[sheet.idx].player} entry={scores[sheet.idx]} compact={twoSided}
          onSave={edit} onDelete={remove} onCancel={backToHistory} />
      )}
    </div>
  )
}
