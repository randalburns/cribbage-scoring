// Scores that come up all the time during play, one tap each
const QUICK = [{ points: 1, text: 'Go' }, { points: 2, text: '2' }]

export default function QuickButtons({ name, disabled, onAdd }) {
  return QUICK.map(q => (
    <button key={q.points} type="button" className="quick" disabled={disabled}
      aria-label={`${name} pegs ${q.points}`} onClick={() => onAdd(q.points)}>{q.text}</button>
  ))
}
