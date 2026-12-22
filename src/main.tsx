import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { createRoutes } from './app/routes/routes'
import { curriculum } from './lessons/curriculum'
import './styles/global.css'

const container = document.getElementById('root')

if (!container) throw new Error('index.html is missing the #root element')

// Nothing is saved yet, so no lesson is completed.
const router = createBrowserRouter(createRoutes(curriculum, []))

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
