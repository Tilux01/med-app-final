import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './i18n'

  // Dynamically import App and render inside try/catch so runtime import or
  // evaluation errors show a visible message instead of a blank page.
  ; (async () => {
    try {
      const { default: App } = await import('./App.jsx')
      createRoot(document.getElementById('root')).render(
        <StrictMode>
          <App />
        </StrictMode>
      )
    } catch (err) {
      // Render a visible error message into the root for easier debugging
      const root = document.getElementById('root')
      if (root) {
        root.innerText = 'App failed to load: ' + (err && err.message ? err.message : String(err))
        root.style.color = 'red'
        root.style.padding = '20px'
        root.style.fontFamily = 'sans-serif'
        root.style.whiteSpace = 'pre-wrap'
      }
      // Also log to console
      // eslint-disable-next-line no-console
      console.error(err)
    }
  })()
