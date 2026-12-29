const KEY = 'cribbage_v1'
const OPEN_KEY = 'cribbage_open'

function isSet(s) {
  return s && typeof s === 'object' && s.id != null &&
    Array.isArray(s.players) && s.players.length >= 2 &&
    s.players.every(p => p && typeof p.name === 'string' && [0, 1, 2].includes(p.track)) &&
    Array.isArray(s.games) && s.games.length > 0 && s.games.every(Array.isArray)
}

export function loadSets() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter(isSet) : []
  } catch {
    return []
  }
}

// Storage can be full or disabled; the app keeps working from memory
export function saveSets(sets) {
  try { localStorage.setItem(KEY, JSON.stringify(sets)) }
  catch (err) { console.warn('Could not save games', err) }
}

// Remembers which set is on screen, so a reload returns to it
export function loadOpenId() {
  try { return sessionStorage.getItem(OPEN_KEY) } catch { return null }
}

export function saveOpenId(id) {
  try {
    if (id) sessionStorage.setItem(OPEN_KEY, id)
    else sessionStorage.removeItem(OPEN_KEY)
  } catch { /* not essential */ }
}

// Two-player sets are scored by the players themselves, one on each side of
// the table, unless one person has chosen to score for both
const ONE_SCORER_KEY = 'cribbage_one_scorer'

export function loadOneScorer() {
  try { return localStorage.getItem(ONE_SCORER_KEY) === '1' } catch { return false }
}

export function saveOneScorer(on) {
  try {
    if (on) localStorage.setItem(ONE_SCORER_KEY, '1')
    else localStorage.removeItem(ONE_SCORER_KEY)
  } catch { /* not essential */ }
}
