import { useState } from 'react'
import Home from './components/Home'
import Setup from './components/Setup'
import Game from './components/Game'
import { loadSets, saveSets, loadOpenId, saveOpenId } from './storage'
import './App.css'

// A set: { id, name, players: [{ name, track }], skunksCount, updatedAt,
//          games: [[{ player, points }]] } - the last game is the current one.
export default function App() {
  const [sets, setSets] = useState(loadSets)
  const [openId, setOpenId] = useState(loadOpenId)
  const [inSetup, setInSetup] = useState(false)
  const open = sets.find(s => s.id === openId)

  function save(next) {
    setSets(next)
    saveSets(next)
  }

  function show(id) {
    setOpenId(id)
    saveOpenId(id)
    setInSetup(false)
  }

  function start(options) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    save([{ ...options, id, games: [[]], updatedAt: Date.now() }, ...sets])
    show(id)
  }

  function setGames(games) {
    save(sets.map(s => (s.id === openId ? { ...s, games, updatedAt: Date.now() } : s)))
  }

  if (inSetup) return <Setup onStart={start} onBack={() => setInSetup(false)} />
  if (open) return <Game set={open} onChange={setGames} onExit={() => show(null)} />
  return (
    <Home
      sets={sets}
      onNew={() => setInSetup(true)}
      onOpen={show}
      onDelete={id => save(sets.filter(s => s.id !== id))}
    />
  )
}
