// Who won the game just finished, and whether it settled the set
export default function Result({ set, result }) {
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
