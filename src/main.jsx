import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { keepUpToDate } from './update.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Only in production builds, so dev always serves fresh code
if (import.meta.env.PROD) keepUpToDate()
