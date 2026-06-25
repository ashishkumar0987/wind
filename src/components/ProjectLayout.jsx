import { useNav } from '../context/NavContext'
import { TC, buildSections } from '../data/towerConfig'
import { useStore } from '../store/useStore'
import TowerViz from './TowerViz'

export default function ProjectLayout({ pid }) {
  const { navigate, params } = useNav()
  const c = TC[pid], secs = buildSections(pid), accent = c.color

  const TOPICS = ['flatness', 'drawing', 'weldable', 'dimensional']

  return (
    <div className="min-h-screen pt-18 pb-14 px-4 tgrid">
      <div className="max-w-6xl mx-auto">
        <div className="mb-5 asu">
          <h1 className="text-xl md:text-2xl font-bold tracking-tight mb-0.5">{c.name}</h1>
          <div className="flex items-center gap-3 text-[11px] text-muted">
            <span className="fm">{c.code}</span><span>{c.type} TOWER</span>
            <span>Total: {(secs.reduce((a, s) => a + s.length, 0) / 1000).toFixed(1)}m</span>
            <span>Weight: {(secs.reduce((a, s) => a + s.weight, 0) / 1000).toFixed(1)}T</span>
          </div>
        </div>
        <div className="grid lg:grid-cols-[200px_1fr] gap-5">
          <div className="hidden lg:block asu" style={{ animationDelay: '60ms' }}>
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
            {secs.map((sec, idx) => {
              let pa = 0, fa = 0, pe = 0
              TOPICS.forEach(t => {
                const k = `status_${pid}_${idx}_${t}`
                const s = useStore(k, 'pending')[0]
                if (s === 'pass') pa++; else if (s === 'fail') fa++; else pe++
              })
              const sc = fa > 0 ? '#f87171' : pa === 4 ? '#4ade80' : '#5f7085'
              const rc = fa > 0 ? 'f' : pa === 4 ? 'p' : 'w'
              return (
                <div key={idx} onClick={() => navigate('section', { pid, si: idx })}
                  className="bg-surface border border-line rounded-lg p-3.5 cursor-pointer hover:border-accent/60 transition-all asu"
                  style={{ animationDelay: `${idx * 50}ms` }} role="button" tabIndex={0}
                  onKeyPress={e => e.key === 'Enter' && navigate('section', { pid, si: idx })}>
                  <div className="flex items-start gap-3">
                    <div className={`sring ${rc} w-9 h-9 rounded-full flex items-center justify-center shrink-0`} style={{ background: `${sc}10`, border: `2px solid ${sc}40` }}>
                      {pa === 4 ? <svg className="w-3.5 h-3.5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/></svg>
                        : fa > 0 ? <svg className="w-3.5 h-3.5 text-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
                        : <span className="text-[10px] font-bold text-muted">S{sec.num}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <h3 className="font-bold text-sm">Section {sec.num}</h3>
                        {c.hasSW && idx === 0 && <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-accent/15 text-accent">SW</span>}
                        <div className="ml-auto flex items-center gap-1">
                          <span className="text-[8px] font-bold text-success">{pa}</span>
                          <span className="text-[8px] text-muted">/</span>
                          <span className="text-[8px] font-bold text-danger">{fa}</span>
                          <span className="text-[8px] text-muted">/</span>
                          <span className="text-[8px] font-bold text-muted">{pe}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-0.5 text-[9px] text-muted">
                        <span>{(sec.length / 1000).toFixed(1)}m</span>
                        <span>Ø {sec.botD}→{sec.topD}</span>
                        <span>Thk {sec.thickness}mm</span>
                        <span>{(sec.weight / 1000).toFixed(1)}T</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex-1 h-1 bg-base rounded-full overflow-hidden"><div className="thk-bar" style={{ width: `${sec.pctThk}%`, background: accent }} /></div>
                        <span className="text-[7px] fm text-muted">{sec.pctThk}%</span>
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-muted shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                  </div>
                </div>
              )
            })}
            <div onClick={() => navigate('status', { pid })}
              className="bg-surface border border-accent/30 rounded-lg p-3.5 cursor-pointer hover:border-accent transition-all asu"
              style={{ animationDelay: `${secs.length * 50}ms` }} role="button" tabIndex={0}
              onKeyPress={e => e.key === 'Enter' && navigate('status', { pid })}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center bg-accent/10 text-accent">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
                </div>
                <div className="flex-1"><div className="flex items-center gap-2"><h3 className="font-bold text-sm">Section All Status</h3><span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-accent/15 text-accent">DASHBOARD</span></div><p className="text-[10px] text-muted">Complete project overview</p></div>
                <svg className="w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}