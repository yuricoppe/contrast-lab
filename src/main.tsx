import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ParView } from './ParView.tsx'
import './styles/tokens.css'
import './styles/app.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <ParView />
  </StrictMode>,
)
