import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SamplePage } from './app/SamplePage/SamplePage'
import './styles/global.css'

const container = document.getElementById('root')

if (!container) throw new Error('sample.html is missing the #root element')

createRoot(container).render(
  <StrictMode>
    <SamplePage />
  </StrictMode>
)
