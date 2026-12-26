import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// No StrictMode: in development it runs effects twice, which speaks each prompt over itself.
createRoot(document.getElementById('root')!).render(<App />)
