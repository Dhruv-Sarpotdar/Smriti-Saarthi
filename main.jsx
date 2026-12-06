import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'

import App from './App.jsx'
import ReminderOverlay from './ReminderOverlay.jsx'


createRoot(
  document.getElementById('root')
).render(

  <StrictMode>

    <App />

    <ReminderOverlay />

  </StrictMode>

)