import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './graph.css'
import GraphView from './GraphView.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GraphView />
  </StrictMode>,
)
