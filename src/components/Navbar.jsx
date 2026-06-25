import { useNav } from '../context/NavContext'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { navigate, params } = useNav()
  const { user, logout } = useAuth()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-base/95 backdrop-blur-sm border-b border-line">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <button onClick={() => navigate('home')} className="flex items-center gap-2.5" aria-label="Home">
          <div className="w-9 h-9">
            <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#253040" strokeWidth="1"/><circle cx="50" cy="50" r="34" fill="none" stroke="#253040" strokeWidth=".5" strokeDasharray="3 3"/><path d="M50 50L50 12Q68 30 50 50" fill="#e8a045" opacity=".9"/><path d="M50 50L88 50Q70 68 50 50" fill="#e8a045" opacity=".8"/><path d="M50 50L50 88Q32 68 50 50" fill="#e8a045" opacity=".7"/><path d="M50 50L12 50Q30 30 50 50" fill="#e8a045" opacity=".6"/><circle cx="50" cy="50" r="7" fill="#0a0e13" stroke="#e8a045" strokeWidth="2"/><circle cx="50" cy="50" r="2.5" fill="#e8a045"/></svg>
          </div>
          <div className="text-left">
            <span className="font-bold text-base tracking-[.2em] text-text">R&S</span>
            <span className="block text-[9px] text-muted tracking-[.15em] -mt-0.5">INSPECTION</span>
          </div>
        </button>
        <div className="flex items-center gap-3">
          {params.page !== 'home' && (
            <button onClick={() => navigate('home')} className="flex items-center gap-1.5 text-muted hover:text-accent transition-colors text-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
              <span className="hidden sm:block">Projects</span>
            </button>
          )}
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-line rounded">
            <div className="w-1.5 h-1.5 rounded-full bg-success"></div>
            <span className="text-[9px] fm text-muted">ONLINE</span>
          </div>

          {/* ✅ USER PROFILE & LOGOUT */}
          {user && (
            <div className="flex items-center gap-2 ml-1 pl-3 border-l border-line">
              <img 
                src={user.photoURL} 
                alt="" 
                className="w-7 h-7 rounded-full border border-line object-cover" 
                referrerPolicy="no-referrer"
              />
              <span className="text-[11px] font-medium hidden sm:block max-w-[90px] truncate">
                {user.displayName?.split(' ')[0]}
              </span>
              <button 
                onClick={logout}
                className="text-[10px] px-2 py-1 rounded bg-danger/10 text-danger hover:bg-danger/20 transition font-bold"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}