import { useNav } from '../context/NavContext'
import { TC, buildSections } from '../data/towerConfig'
import { useStore } from '../store/useStore'

// ✅ APNA VIDEO KA NAAM YAHAN LIKHO (public folder mein jo naam hai wahi)
const VIDEO_SRC = "/work.mp4"

export default function HomePage() {
  const { navigate } = useNav()
  return (
    // ✅ relative + overflow-hidden add kiya
    <div className="relative min-h-screen pt-20 pb-14 px-4 tgrid overflow-hidden">
      
      {/* ✅ VIDEO BACKGROUND */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover -z-20"
      >
        <source src={VIDEO_SRC} type="video/mp4" />
      </video>

      {/* ✅ DARK OVERLAY (taaki text padha ja sake) */}
      <div className="absolute top-0 left-0 w-full h-full bg-black/70 -z-10"></div>

      {/* ✅ ORIGINAL CONTENT (z-10 add kiya) */}
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2 text-white">Global Wind <span className="text-accent">Power Limited</span></h1>
          <p className="text-sm text-gray-300 max-w-lg mx-auto">Tower section inspection and quality control tool</p>
        </div>

        {/* 3D Showcase Button */}
        <div className="flex justify-center mb-8">
          <button
            onClick={() => navigate('showcase')}
            className="bp px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 text-white hover:bg-white/20 transition-all"
          >
            <span>🎮</span> 3D Interactive Showcases
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.values(TC).map((p, i) => {
            const secs = buildSections(p.id); let pa = 0, fa = 0, pe = 0
            secs.forEach((_, idx) => { ['flatness', 'drawing', 'weldable', 'dimensional'].forEach(t => { const s = useStore(`status_${p.id}_${idx}_${t}`, 'pending')[0]; if (s === 'pass') pa++; else if (s === 'fail') fa++; else pe++ }) })
            return (
              <div key={p.id} onClick={() => navigate('project', { pid: p.id })} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-4 cursor-pointer hover:bg-white/15 transition-all" role="button" tabIndex={0} onKeyPress={e => e.key === 'Enter' && navigate('project', { pid: p.id })}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded flex items-center justify-center" style={{ background: `${p.color}25`, border: `1px solid ${p.color}50` }}><span className="fm text-xs font-bold" style={{ color: p.color }}>{p.code.slice(0, 3)}</span></div>
                  <div className="flex items-center gap-1.5">
                    {pa > 0 && <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-green-500/20 text-green-400">{pa}</span>}
                    {fa > 0 && <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-red-500/20 text-red-400">{fa}</span>}
                    {pe > 0 && <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-white/10 text-gray-400">{pe}</span>}
                  </div>
                </div>
                <h3 className="text-lg font-bold tracking-wide mb-0.5 text-white">{p.name}</h3>
                <div className="flex items-center gap-3 text-[10px] text-gray-400 mb-3"><span className="fm">{p.code}</span><span>{p.type}</span><span>{secs.length} Sec</span></div>
                <div className="flex items-center justify-between pt-2.5 border-t border-white/20"><span className="text-xs text-gray-400">{(secs.reduce((a, s) => a + s.length, 0) / 1000).toFixed(1)}m</span><svg className="w-4 h-4" style={{ color: p.color }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg></div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}