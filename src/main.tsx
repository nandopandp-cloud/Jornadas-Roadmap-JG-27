import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { useRoute } from './router'
import Hub from './platform/Hub'
import Standalone from './platform/Standalone'
import './platform/platform.css'

function App() {
  const route = useRoute()
  if (route.name === 'prototype') return <Standalone key={`${route.slug}?${route.params}`} slug={route.slug} params={route.params} />
  return <Hub slug={route.slug} />
}

// deploy novo com a aba aberta: os pedaços antigos do app saem do ar → recarrega uma vez sozinho
window.addEventListener('vite:preloadError', (e) => {
  const ult = Number(sessionStorage.getItem('recarga-versao') ?? 0)
  if (Date.now() - ult < 15000) return
  e.preventDefault()
  sessionStorage.setItem('recarga-versao', String(Date.now()))
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>
      <App />
    </Suspense>
  </StrictMode>,
)
