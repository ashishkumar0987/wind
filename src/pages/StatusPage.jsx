import { useNav } from '../context/NavContext'
import { TC, buildSections, DIM_FIELDS } from '../data/towerConfig'
import { useStore } from '../store/useStore'

const TOPICS_4 = [
  { key: 'flatness', label: 'Flange Flatness' },
  { key: 'drawing', label: 'Section Drawing' },
  { key: 'weldable', label: 'Weldable Check List' },
  { key: 'dimensional', label: 'Final Dimensional' },
]

export default function StatusPage() {
  const { navigate, params } = useNav()
  const { pid } = params
  const c = TC[pid], secs = buildSections(pid), accent = c.color

  const allStats = secs.map((sec, si) => {
    const topics = TOPICS_4.map(t => {
      const [st] = useStore(`status_${pid}_${si}_${t.key}`, 'pending')
      let detail = ''
      if (t.key === 'flatness') {
        const d = useStore(`flat_${pid}_${si}`, {})[0]
        const keys = Object.keys(d?.bottom || {})
        detail = keys.length > 0 ? `${keys.length} pts measured` : 'Not measured'
      } else if (t.key === 'drawing') {
        const m = useStore(`files_${pid}_${si}_drawing`, [])[0]
        detail = m.length > 0 ? `${m.length} PDFs` : 'No PDFs'
      } else if (t.key === 'weldable') {
        const m = useStore(`files_${pid}_${si}_weldable`, [])[0]
        detail = m.length > 0 ? `${m.length} PDFs` : 'No PDFs'
      } else if (t.key === 'dimensional') {
        const d = useStore(`dim_${pid}_${si}`, {})[0]
        const filled = Object.values(d).filter(v => v != null && !isNaN(v)).length
        const fields = (DIM_FIELDS[sec.num] || DIM_FIELDS[5]).length
        const imgM = useStore(`files_${pid}_${si}_dim_img`, [])[0]
        detail = `${filled}/${fields} measured${imgM.length > 0 ? ` | ${imgM.length} imgs` : ''}`
      }
      return { ...t, st, detail }
    })
    const pa = topics.filter(t => t.st === 'pass').length
    const fa = topics.filter(t => t.st === 'fail').length
    return { sec, si, topics, pa, fa, pe: 4 - pa - fa }
  })

  const totPa = allStats.reduce((a, s) => a + s.pa, 0)
  const totFa = allStats.reduce((a, s) => a + s.fa, 0)
  const totPe = allStats.reduce((a, s) => a + s.pe, 0)
  const tot = secs.length * 4
  const pct = Math.round((totPa / tot) * 100)
  const pc = totFa > 0 ? '#f87171' : pct === 100 ? '#4ade80' : '#e8a045'

  return (
    <div className="min-h-screen pt-18 pb-14 px-4 tgrid">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => navigate('project', { pid })} className="flex items-center gap-1.5 text-muted hover:text-accent mb-4 transition-colors text-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>Back to {c.name}
        </button>
        <div className="bg-surface border border-line rounded-lg p-4 mb-5 asu">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div><h1 className="text-lg font-bold">Section All Status</h1><p className="text-[10px] text-muted">{c.name} - {c.code}</p></div>
            <div className="flex items-center gap-2"><span className="text-[10px] fm text-muted">{totPa}/{tot}</span><span className="text-xs font-bold" style={{ color: pc }}>{pct}%</span></div>
          </div>
          <div className="h-1.5 bg-base rounded-full overflow-hidden flex">
            {totPa > 0 && <div className="h-full bg-success transition-all duration-500" style={{ width: `${(totPa / tot) * 100}%` }} />}
            {totFa > 0 && <div className="h-full bg-danger transition-all duration-500" style={{ width: `${(totFa / tot) * 100}%` }} />}
          </div>
          <div className="flex items-center gap-4 mt-2.5 text-[10px]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-success"></span>OK: <span className="font-bold text-success">{totPa}</span></span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-danger"></span>FAIL: <span className="font-bold text-danger">{totFa}</span></span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-line"></span>PEND: <span className="font-bold text-muted">{totPe}</span></span>
          </div>
        </div>

        <div className="space-y-3">
          {allStats.map(({ sec, si, topics, pa, fa, pe }) => {
            const sc = fa > 0 ? '#f87171' : pa === 4 ? '#4ade80' : '#5f7085'
            return (
              <div key={si} className="bg-surface border border-line rounded-lg p-3 asu" style={{ animationDelay: `${si * 40}ms` }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: `${sc}10`, border: `2px solid ${sc}40` }}>
                    {pa === 4 ? <svg className="w-3 h-3 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/></svg>
                      : fa > 0 ? <svg className="w-3 h-3 text-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
                      : <span className="text-[9px] font-bold text-muted">{sec.num}</span>}
                  </div>
                  <span className="font-bold text-sm">Section {sec.num}</span>
                  <span className="text-[9px] text-muted fm">{sec.length.toLocaleString()}mm | Ø {sec.botD}→{sec.topD} | Thk {sec.thickness}mm | {(sec.weight / 1000).toFixed(1)}T</span>
                  <span className="text-[9px] font-bold ml-auto" style={{ color: sc }}>{pa}/4</span>
                  <button onClick={() => navigate('section', { pid, si })} className="text-[9px] text-accent hover:underline">Open →</button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {topics.map(t => {
                    const tsc = t.st === 'pass' ? '#4ade80' : t.st === 'fail' ? '#f87171' : '#5f7085'
                    return (
                      <div key={t.key} className="rounded p-2 border" style={{ background: `${tsc}06`, borderColor: `${tsc}20` }}>
                        <p className="text-[9px] text-muted">{t.label}</p>
                        <span className="text-[10px] font-bold" style={{ color: tsc }}>{t.st === 'pass' ? 'OK' : t.st === 'fail' ? 'FAIL' : 'PENDING'}</span>
                        <p className="text-[8px] text-muted mt-0.5">{t.detail}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        <div className={`mt-5 rounded-xl p-5 text-center border asu ${pct === 100 && totFa === 0 ? 'bg-success/5 border-success/25' : totFa > 0 ? 'bg-danger/5 border-danger/25' : 'bg-surface border-line'}`}
          style={{ animationDelay: `${secs.length * 40 + 40}ms` }}>
          {pct === 100 && totFa === 0 ? <><span className="text-success flex justify-center text-2xl">✓</span><h3 className="font-bold text-lg text-success">All Sections Passed</h3></>
            : totFa > 0 ? <><span className="text-danger flex justify-center text-2xl">🔥</span><h3 className="font-bold text-lg text-danger">{totFa} Topic{totFa > 1 ? 's' : ''} Failed</h3></>
            : <><span className="text-accent flex justify-center text-2xl">☐</span><h3 className="font-bold text-lg text-accent">{totPe} Topic{totPe > 1 ? 's' : ''} Pending</h3></>}
        </div>
      </div>
    </div>
  )
}