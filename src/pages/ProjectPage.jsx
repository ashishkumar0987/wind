import { useNav } from '../context/NavContext'
import { TC, buildSections } from '../data/towerConfig'
import { useStore } from '../store/useStore'
import TowerViz from '../components/TowerViz'

export default function ProjectPage() {
  const { navigate, params } = useNav()
  const { pid } = params
  const c = TC[pid], secs = buildSections(pid), accent = c.color

  return (
    <div className="min-h-screen pt-18 pb-14 px-4 tgrid">
      <div className="max-w-6xl mx-auto">
        <div className="mb-5">
          <h1 className="text-xl md:text-2xl font-bold tracking-tight mb-0.5">{c.name}</h1>
          <div className="flex items-center gap-3 text-[11px] text-muted">
            <span className="fm">{c.code}</span><span>{c.type} TOWER</span>
            <span>Total: {(secs.reduce((a, s) => a + s.length, 0) / 1000).toFixed(1)}m</span>
            <span>Weight: {(secs.reduce((a, s) => a + s.weight, 0) / 1000).toFixed(1)}T</span>
          </div>
        </div>
        
        <div className="grid lg:grid-cols-[200px_1fr] gap-5">
          <div className="hidden lg:block">
            <div className="bg-surface border border-line rounded-lg p-3 sticky top-16">
              <TowerViz sections={secs} color={accent} h={380} w={170} />
              <div className="mt-3 pt-2 border-t border-line space-y-1 text-[9px]">
                <div className="flex justify-between"><span className="text-muted">Bot Ø</span><span className="fm" style={{ color: accent }}>{secs[0].botD}mm</span></div>
                <div className="flex justify-between"><span className="text-muted">Top Ø</span><span className="fm" style={{ color: accent }}>{secs[secs.length - 1].topD}mm</span></div>
                <div className="flex justify-between"><span className="text-muted">Sections</span><span className="fm">{secs.length}</span></div>
              </div>
            </div>
          </div>
          
          <div className="space-y-2.5">
            {secs.map((sec, idx) => (
              <div 
                key={idx} 
                // ✅ TOPIC HATA DIYA — AB PEHLE TOPIC SELECTION PAGE KHULEGA
                onClick={() => navigate('section', { pid, si: idx })} 
                className="bg-surface border border-line rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold">Section {sec.num}</h3>
                    <p className="text-sm text-muted">Len: {sec.length.toLocaleString()}mm • Thk: {sec.thickness}mm</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-muted">Click to inspect 5 topics</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}