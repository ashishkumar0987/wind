import { useState } from 'react'
import FlangeFlatness3D from '../components/FlangeFlatness3D'
import WindTurbine3D from '../components/WindTurbine3D'

export default function ShowcasePage({ onBack }) {
  const [active, setActive] = useState(null)

  if (active === 'flange') {
    return <FlangeFlatness3D accent="#00e676" onBack={() => setActive(null)} />
  }
  if (active === 'turbine') {
    return <WindTurbine3D accent="#e8a045" onBack={() => setActive(null)} />
  }

  return (
    <div className="min-h-screen bg-base" style={{ fontFamily: "'Source Sans 3',sans-serif" }}>
      {/* Header */}
      <div className="border-b border-line">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3 mb-4">
            {onBack && (
              <button onClick={onBack} className="w-9 h-9 rounded-lg bg-surface border border-line flex items-center justify-center text-muted hover:text-accent transition-all text-sm">
                ←
              </button>
            )}
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'Rajdhani,sans-serif' }}>3D Interactive Showcases</h1>
          </div>
          <p className="text-muted text-sm max-w-xl">
            Explore our wind turbine technology through immersive 3D visualizations. Click to launch a full-screen interactive experience.
          </p>
        </div>
      </div>

      {/* Cards */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Flange Flatness Card */}
          <div
            onClick={() => setActive('flange')}
            className="group cursor-pointer rounded-xl overflow-hidden border border-line hover:border-[#00e676]/40 transition-all hover:shadow-[0_0_40px_rgba(0,230,118,0.08)]"
          >
            <div className="h-56 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #060a08 0%, #0c1a10 50%, #061208 100%)' }}>
              <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(0,230,118,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,230,118,0.03) 1px,transparent 1px)', backgroundSize: '30px 30px' }} />
              {/* Mini flange illustration */}
              <div className="absolute inset-0 flex items-center justify-center">
                <svg width="180" height="180" viewBox="0 0 180 180" className="opacity-30 group-hover:opacity-50 transition-opacity">
                  <circle cx="90" cy="90" r="80" fill="none" stroke="#00e676" strokeWidth="1.5"/>
                  <circle cx="90" cy="90" r="55" fill="none" stroke="#00e676" strokeWidth="1" strokeDasharray="4 4"/>
                  <circle cx="90" cy="90" r="8" fill="#00e676" opacity="0.5"/>
                  {/* Color segments */}
                  <path d="M 90 10 A 80 80 0 0 1 170 90" fill="none" stroke="#ff4444" strokeWidth="6" opacity="0.4"/>
                  <path d="M 170 90 A 80 80 0 0 1 90 170" fill="none" stroke="#00e676" strokeWidth="6" opacity="0.4"/>
                  <path d="M 90 170 A 80 80 0 0 1 10 90" fill="none" stroke="#00aaff" strokeWidth="6" opacity="0.4"/>
                  <path d="M 10 90 A 80 80 0 0 1 90 10" fill="none" stroke="#ffaa00" strokeWidth="6" opacity="0.4"/>
                  {/* Measurement points */}
                  {[0,30,60,90,120,150,180,210,240,270,300,330].map(a => {
                    const rad = a * Math.PI / 180
                    return <circle key={a} cx={90 + 67 * Math.cos(rad)} cy={90 + 67 * Math.sin(rad)} r="3" fill="#00e676" opacity="0.6"/>
                  })}
                </svg>
              </div>
              <div className="absolute top-4 left-4 px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase" style={{ background: 'rgba(0,230,118,0.12)', color: '#00e676', border: '1px solid rgba(0,230,118,0.3)', fontFamily: 'Rajdhani,sans-serif' }}>
                7 Scenes
              </div>
            </div>
            <div className="p-6 bg-surface">
              <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'Rajdhani,sans-serif', color: '#00e676' }}>Flange Flatness Measurement</h2>
              <p className="text-sm text-muted mb-4 leading-relaxed">
                Discover the patented sectional measurement method for tower flanges. See how 3D deviation maps, laser scanning, and ground-level measurement ensure perfect joining of tower sections.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Sectional Scan', '3D Deviation Map', 'Laser Technology', 'Ground Level'].map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded text-[10px]" style={{ background: 'rgba(0,230,118,0.08)', color: '#00e676', border: '1px solid rgba(0,230,118,0.15)' }}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted group-hover:text-[#00e676] transition-colors">
                <span>Launch Interactive 3D</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          </div>

          {/* Wind Turbine Card */}
          <div
            onClick={() => setActive('turbine')}
            className="group cursor-pointer rounded-xl overflow-hidden border border-line hover:border-[#e8a045]/40 transition-all hover:shadow-[0_0_40px_rgba(232,160,69,0.08)]"
          >
            <div className="h-56 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #060b14 0%, #0c1520 50%, #080e18 100%)' }}>
              <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(232,160,69,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(232,160,69,0.02) 1px,transparent 1px)', backgroundSize: '30px 30px' }} />
              {/* Mini turbine illustration */}
              <div className="absolute inset-0 flex items-center justify-center">
                <svg width="120" height="200" viewBox="0 0 120 200" className="opacity-30 group-hover:opacity-50 transition-opacity">
                  {/* Tower */}
                  <rect x="55" y="70" width="10" height="120" fill="none" stroke="#e8a045" strokeWidth="1.5" rx="2"/>
                  {/* Nacelle */}
                  <rect x="40" y="60" width="35" height="14" rx="4" fill="none" stroke="#e8a045" strokeWidth="1.5"/>
                  {/* Blades */}
                  <line x1="57" y1="67" x2="57" y2="10" stroke="#e8a045" strokeWidth="1.5" strokeLinecap="round"/>
                  <line x1="57" y1="67" x2="100" y2="90" stroke="#e8a045" strokeWidth="1.5" strokeLinecap="round"/>
                  <line x1="57" y1="67" x2="15" y2="90" stroke="#e8a045" strokeWidth="1.5" strokeLinecap="round"/>
                  {/* Hub */}
                  <circle cx="57" cy="67" r="4" fill="#e8a045" opacity="0.5"/>
                  {/* Ground */}
                  <line x1="10" y1="190" x2="110" y2="190" stroke="#e8a045" strokeWidth="0.5" opacity="0.3"/>
                  {/* Stars */}
                  {[{x:20,y:15},{x:90,y:8},{x:105,y:30},{x:10,y:45},{x:80,y:50}].map((s,i) => (
                    <circle key={i} cx={s.x} cy={s.y} r="1" fill="#e8a045" opacity="0.4"/>
                  ))}
                  {/* Wind arrows */}
                  {[{x:5,y:60},{x:5,y:80},{x:5,y:100}].map((a,i) => (
                    <g key={i}><line x1={a.x} y1={a.y} x2={a.x+15} y2={a.y} stroke="#22d3a8" strokeWidth="0.8" opacity="0.4"/>
                    <polygon points={`${a.x+15},${a.y-2} ${a.x+20},${a.y} ${a.x+15},${a.y+2}`} fill="#22d3a8" opacity="0.4"/></g>
                  ))}
                </svg>
              </div>
              <div className="absolute top-4 left-4 px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase" style={{ background: 'rgba(232,160,69,0.12)', color: '#e8a045', border: '1px solid rgba(232,160,69,0.3)', fontFamily: 'Rajdhani,sans-serif' }}>
                10 Scenes
              </div>
            </div>
            <div className="p-6 bg-surface">
              <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'Rajdhani,sans-serif', color: '#e8a045' }}>How Wind Turbines Work</h2>
              <p className="text-sm text-muted mb-4 leading-relaxed">
                From wind to electricity — explore the complete journey through rotor dynamics, gearbox mechanics, generator operation, and grid connection in an immersive 3D experience.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Rotor Dynamics', 'Gearbox', 'Generator', 'Speed Gauge', 'Wind Farm'].map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded text-[10px]" style={{ background: 'rgba(232,160,69,0.08)', color: '#e8a045', border: '1px solid rgba(232,160,69,0.15)' }}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted group-hover:text-[#e8a045] transition-colors">
                <span>Launch Interactive 3D</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          </div>

        </div>

        {/* Info section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '📱', title: 'Fully Interactive', desc: 'Play, pause, skip scenes. Use keyboard arrows or click the progress bar to navigate.' },
            { icon: '🎨', title: 'Real-time 3D Rendering', desc: 'Powered by Three.js with physically-based materials, dynamic lighting, and particle effects.' },
            { icon: '⚡', title: 'Optimized Performance', desc: 'Adaptive pixel ratio, efficient geometry, and clean disposal to prevent memory leaks.' }
          ].map((item, i) => (
            <div key={i} className="bg-surface border border-line rounded-lg p-5">
              <div className="text-2xl mb-3">{item.icon}</div>
              <h3 className="font-bold text-sm mb-1" style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: '1rem' }}>{item.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}