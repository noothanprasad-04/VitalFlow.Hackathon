import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { VitalsProvider } from './contexts/VitalsContext'
import { AuthProvider } from './lib/AuthContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <VitalsProvider>
        <App />
      </VitalsProvider>
    </AuthProvider>
  </StrictMode>,
)
