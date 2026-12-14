import { lazy, Suspense, useEffect } from 'react'
import { defaultWeddingConfig } from './config/weddingConfig.js'
import { themeVariables } from './config/themeConfig.js'
import Invitation from './pages/Invitation.jsx'

const Builder = lazy(() => import('./pages/Builder.jsx'))

export default function App() {
  const isBuilder = /^\/builder\/?$/.test(window.location.pathname)

  useEffect(() => {
    document.title = isBuilder
      ? 'Invitation Studio'
      : `${defaultWeddingConfig.groomName} & ${defaultWeddingConfig.brideName} | Wedding Invitation`
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', defaultWeddingConfig.theme.primaryBg)
  }, [isBuilder])

  if (isBuilder) {
    return (
      <Suspense fallback={<p className="app-loading" role="status">Opening the invitation studio…</p>}>
        <Builder />
      </Suspense>
    )
  }

  return (
    <div className="invitation-surround" style={themeVariables(defaultWeddingConfig.theme)}>
      <Invitation config={defaultWeddingConfig} />
    </div>
  )
}
