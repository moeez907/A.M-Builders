import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// import './index.css' // Tailwind or custom CSS removed; Bootstrap is loaded via CDN
import 'bootstrap/dist/js/bootstrap.bundle.min.js'  // Bootstrap JavaScript for mobile navigation
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
