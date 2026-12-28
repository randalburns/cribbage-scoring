// Small lane-and-peg marker used wherever a player is named
export default function PegDot({ track, peg }) {
  return <span className={`peg-dot track-${track}`} aria-hidden="true"><span className={`peg-metal metal-${peg}`} /></span>
}
