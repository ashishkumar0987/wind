import { useState, useCallback } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import { NavProvider } from './context/NavContext'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import ProjectPage from './pages/ProjectPage'
import SectionPage from './pages/SectionPage'
import StatusPage from './pages/StatusPage'
import ShowcasePage from './pages/ShowcasePage'
import Inox from './projects/Inox'
import Acme from './projects/Acme'
import Venwind from './projects/Venwind'
import Invision from './projects/Invision'

const PROJECT_MAP = {
  senvion_2xm: ProjectPage,
  senvion_4xm: ProjectPage,
  inox: Inox,
  jsw: ProjectPage,
  acme: Acme,
  venwind: Venwind,
  invision: Invision
}

function AppGuard({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-muted">Loading...</span>
        </div>
      </div>
    )
  }
  
  if (!user) return <LoginPage />
  return children
}

export default function App() {
  const [page, setPage] = useState('home')
  const [params, setParams] = useState({})

  const navigate = useCallback((p, pm = {}) => {
    setPage(p)
    setParams(pm)
    window.scrollTo(0, 0)
  }, [])

  const renderPage = () => {
    if (page === 'home') return <HomePage />
    if (page === 'showcase') return <ShowcasePage onBack={() => navigate('home')} />
    if (page === 'project' && PROJECT_MAP[params.pid]) {
      const Comp = PROJECT_MAP[params.pid]
      return <Comp />
    }
    if (page === 'section') return <SectionPage />
    if (page === 'status') return <StatusPage />
    return <HomePage />
  }

  return (
    <AuthProvider>
      <AppGuard>
        <NavProvider navigate={navigate} params={params}>
          <Navbar />
          {renderPage()}
        </NavProvider>
      </AppGuard>
    </AuthProvider>
  )
}