import './lib/freshStart.js' // must stay first
import '@fontsource-variable/inter/opsz.css'
import '@fontsource-variable/noto-sans-arabic'
import './styles.css'
import { createRoot } from 'react-dom/client'
import { App } from './App.jsx'

createRoot(document.getElementById('root')).render(<App />)
