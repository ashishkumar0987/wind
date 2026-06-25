import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'

function SWViz({ pts, swd, sz = 240, accent }) {
  const cv = useRef(null), step = Math.max(1, Math.floor(pts / 6))
  useEffect(() => {
    const c = cv.current; if (!c) return
    const x = c.getContext('2d'), d = devicePixelRatio || 1
    c.width = sz * d; c.height = sz * d; x.scale(d, d)
    const cx = sz / 2, cy = sz / 2, oR = sz / 2 - 20, iR = oR * .6, mR = (oR + iR) / 2
    x.clearRect(0, 0, sz, sz)
    [oR, iR].forEach(r => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.strokeStyle = '#253040'; x.lineWidth = 1; x.stroke() })
    x.beginPath(); x.arc(cx, cy, mR, 0, Math.PI * 2); x.setLineDash([3, 4]); x.strokeStyle = '#1a2430'; x.stroke(); x.setLineDash([])
    x.beginPath(); x.arc(cx, cy, 13, 0, Math.PI * 2); x.fillStyle = '#111820'; x.fill(); x.strokeStyle = accent || '#e8a045'; x.lineWidth = 2; x.stroke()
    if (swd && swd.length > 0) {
      swd.forEach(sw => {
        if (sw.iD === null && sw.oD === null) return
        const a1 = ((sw.p - 1) * (360 / pts) - 90) * Math.PI / 180, a2 = ((sw.c - 1) * (360 / pts) - 90) * Math.PI / 180
        const mx = Math.max(sw.aiD || 0, sw.aoD || 0)
        x.beginPath(); x.moveTo(cx + Math.cos(a1) * mR, cy + Math.sin(a1) * mR); x.lineTo(cx + Math.cos(a2) * mR, cy + Math.sin(a2) * mR)
        x.strokeStyle = mx > .75 ? '#f87171' : mx > .5 ? '#e8a045' : '#4ade80'; x.lineWidth = 1.5; x.globalAlpha = .35; x.stroke(); x.globalAlpha = 1
      })
    }
    for (let i = 1; i <= pts; i++) {
      const a = ((i - 1) * (360 / pts) - 90) * Math.PI / 180
      const sw = swd && swd[i - 1] ? swd[i - 1] : { iD: null, oD: null, aiD: 0, aoD: 0 }
      const gc = (abs, n) => n ? '#253040' : abs > .75 ? '#f87171' : abs > .5 ? '#e8a045' : '#60a5fa'
      x.beginPath(); x.arc(cx + Math.cos(a) * iR, cy + Math.sin(a) * iR, 5, 0, Math.PI * 2); x.fillStyle = gc(sw.aiD || 0, sw.iD === null); x.fill()
      x.beginPath(); x.arc(cx + Math.cos(a) * oR, cy + Math.sin(a) * oR, 5, 0, Math.PI * 2); x.fillStyle = gc(sw.aoD || 0, sw.oD === null); x.fill()
      x.fillStyle = '#5f7085'; x.font = '10px Rajdhani'; x.textAlign = 'center'; x.fillText(String(i), cx + Math.cos(a) * (oR + 12), cy + Math.sin(a) * (oR + 12))
    }
    x.fillStyle = accent || '#e8a045'; x.font = 'bold 10px Rajdhani'; x.textAlign = 'center'; x.fillText(`${Math.round(step * 360 / pts)}°`, cx, cy + 3)
  }, [pts, swd, sz, step, accent])
  return <canvas ref={cv} style={{ width: sz, height: sz }} className="block" />
}

function SWBar({ swd, tol = .75, h = 160 }) {
  const cv = useRef(null), n = swd ? swd.length : 0
  useEffect(() => {
    const c = cv.current; if (!c || !n || !swd) return
    const rw = c.parentElement.getBoundingClientRect().width, w = rw, x = c.getContext('2d'), d = devicePixelRatio || 1
    c.width = w * d; c.height = h * d; x.scale(d, d); x.clearRect(0, 0, w, h)
    const pL = 46, pR = 10, pT = 10, pB = 26, cW = w - pL - pR, cH = h - pT - pB, my = pT + cH / 2
    let mv = tol; swd.forEach(s => { if (s.iD !== null) mv = Math.max(mv, Math.abs(s.iD)); if (s.oD !== null) mv = Math.max(mv, Math.abs(s.oD)) })
    mv = Math.ceil(mv * 2) / 2; if (mv < tol + .25) mv = tol + .25; const sY = (cH / 2) / mv
    x.strokeStyle = '#1a2430'; x.lineWidth = .5; x.setLineDash([2, 3])
    for (let v = -mv; v <= mv; v += .25) { const y = my - v * sY; if (y < pT || y > pT + cH) continue; x.beginPath(); x.moveTo(pL, y); x.lineTo(pL + cW, y); x.stroke() }
    x.setLineDash([]); x.strokeStyle = '#f87171'; x.lineWidth = 1.5; x.setLineDash([5, 3])
    [tol, -tol].forEach(t => { const y = my - t * sY; x.beginPath(); x.moveTo(pL, y); x.lineTo(pL + cW, y); x.stroke() }); x.setLineDash([])
    x.strokeStyle = '#5f7085'; x.lineWidth = 1; x.beginPath(); x.moveTo(pL, my); x.lineTo(pL + cW, my); x.stroke()
    const gW = cW / n, bW = Math.max(2, Math.min(7, (gW - 3) / 2))
    swd.forEach((sw, i) => {
      const gX = pL + i * gW + gW / 2
      const db = (v, off, c1, c2, c3) => { if (v === null) return; const hh = v * sY, ah = Math.abs(hh), av = Math.abs(v); x.fillStyle = av > tol ? c2 : av > tol * .7 ? c3 : c1; x.fillRect(gX + off, hh >= 0 ? my - hh : my, bW, ah) }
      db(sw.iD, -bW - .5, '#60a5fa', '#f87171', '#e8a045'); db(sw.oD, .5, '#a78bfa', '#fb7185', '#fbbf24')
      x.fillStyle = '#5f7085'; x.font = '8px JetBrains Mono'; x.textAlign = 'center'; if (n <= 28 || i % 2 === 0) x.fillText(String(i + 1), gX, pT + cH + 12)
    })
    x.fillStyle = '#5f7085'; x.font = '8px JetBrains Mono'; x.textAlign = 'right'
    [-mv, -tol, 0, tol, mv].forEach(v => { const y = my - v * sY; if (y < pT - 4 || y > pT + cH + 4) return; x.fillText(v === 0 ? '0' : (v > 0 ? '+' + v.toFixed(2) : v.toFixed(2)), pL - 5, y + 3) })
  }, [swd, tol, h, n])
  return <canvas ref={cv} style={{ width: '100%', height: h }} className="block" />
}

export default function SenvionSW({ pid, si, accent }) {
  const sKey = `sw_${pid}_${si}`
  const [pts, setPts] = useState(() => { try { return JSON.parse(localStorage.getItem(`${sKey}_pts`)) || 12 } catch { return 12 } })
  const [aF, setAF] = useState('bottom')
  const [saved, setSaved] = useStore(sKey, { bottom: {}, top: {} })
  const [meas, setMeas] = useState(saved)
  const [res, setRes] = useState(null)
  const TOL = .75, MI = 2.0, opts = [8, 12, 16, 20, 24, 28, 32, 36, 40]
  const step = Math.max(1, Math.floor(pts / 6)), aS = 360 / pts, iD = Math.round(step * aS)

  useEffect(() => { localStorage.setItem(`${sKey}_pts`, JSON.stringify(pts)) }, [sKey, pts])

  const swd = useMemo(() => {
    const d = meas[aF] || {}
    return Array.from({ length: pts }, (_, i) => {
      const pt = i + 1, ci = ((i + step) % pts) + 1, it = d[pt] || {}, ct = d[ci] || {}
      const hI = it.inner != null && !isNaN(it.inner) && ct.inner != null && !isNaN(ct.inner)
      const hO = it.outer != null && !isNaN(it.outer) && ct.outer != null && !isNaN(ct.outer)
      const id = hI ? it.inner - ct.inner : null, od = hO ? it.outer - ct.outer : null
      return { p: pt, c: ci, ang: Math.round(i * aS), iV: it.inner ?? null, oV: it.outer ?? null, iD: id, oD: od, aiD: id !== null ? Math.abs(id) : null, aoD: od !== null ? Math.abs(od) : null, nr: (id !== null && Math.abs(id) > TOL) || (od !== null && Math.abs(od) > TOL) }
    })
  }, [meas, aF, pts, step, aS])

  const hC = useCallback((f, r, pt, v) => {
    const val = parseFloat(v); setMeas(pr => { const n = { ...pr }; if (!n[f]) n[f] = {}; if (!n[f][pt]) n[f][pt] = {}; n[f][pt][r] = (isNaN(val) || v === '') ? null : Math.max(-MI, Math.min(MI, val)); return n }); setRes(null)
  }, [])

  const valid = useMemo(() => { const d = meas[aF] || {}; for (let i = 1; i <= pts; i++) { const it = d[i] || {}; if (it.inner == null || isNaN(it.inner) || it.outer == null || isNaN(it.outer)) return false } return true }, [meas, aF, pts])
  const rc = useMemo(() => swd.filter(s => s.nr).length, [swd])

  const calc = useCallback(() => {
    const d = meas[aF] || {}
    let ok = true
    for (let i = 1; i <= pts; i++) { const it = d[i] || {}; if (it.inner == null || isNaN(it.inner) || it.outer == null || isNaN(it.outer)) { ok = false; break } }
    if (!ok) return
    const cors = []
    swd.forEach(sw => {
      [['iD', 'INNER'], ['oD', 'OUTER']].forEach(([k, rad]) => {
        const df = sw[k]; if (df !== null && Math.abs(df) > TOL) {
          const hp = df > 0 ? sw.c : sw.p
          cors.push({ p: sw.p, c: sw.c, r: rad, d: df, hp, dt: df > 0 ? `Pt ${sw.p} HIGH (+${df.toFixed(3)}) - Heat Pt ${hp}` : `Pt ${sw.p} LOW (${df.toFixed(3)}) - Heat Pt ${hp}` })
        }
      })
    })
    const hm = {}; cors.forEach(c => { const k = `Pt ${c.hp} (${c.r})`; if (!hm[k]) hm[k] = []; hm[k].push(c) })
    const mI = Math.max(...swd.map(s => s.aiD || 0)), mO = Math.max(...swd.map(s => s.aoD || 0)), mD = Math.max(mI, mO)
    setRes({ mI: mI.toFixed(3), mO: mO.toFixed(3), mD: mD.toFixed(3), st: mD <= TOL, cors, hm, tr: cors.length })
    setSaved({ ...meas })
  }, [meas, aF, pts, swd, setSaved])

  return (
    <div>
      <div className="bg-surface border border-line rounded-lg p-4 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-bold text-sm">Short Waviness Flange Flatness</h2><p className="text-[10px] text-muted">P[i]-P[i+{step}] at {iD}° | Tol: {TOL}mm</p></div>
          <div className="flex items-center gap-1 flex-wrap">{opts.map(o => (<button key={o} onClick={() => { setPts(o); setMeas({ bottom: {}, top: {} }); setRes(null) }} className={`px-2 py-0.5 rounded text-[10px] fm transition-all ${pts === o ? 'text-base font-bold' : 'bg-base border border-line text-muted hover:border-accent'}`} style={pts === o ? { background: accent || '#e8a045', color: '#0a0e13' } : {}}>{o}</button>))}</div>
        </div>
      </div>
      <div className="flex gap-2 mb-3">{['bottom', 'top'].map(f => (<button key={f} onClick={() => { setAF(f); setRes(null) }} className={`flex-1 py-2 rounded font-bold text-sm transition-all capitalize ${aF === f ? 'text-base' : 'bg-surface border border-line text-muted'}`} style={aF === f ? { background: accent || '#e8a045' } : {}}>{f} Flange</button>))}</div>
      <div className="grid lg:grid-cols-3 gap-4 mb-3">
        <div className="bg-surface border border-line rounded-lg p-3">
          <div className="flex justify-center"><SWViz pts={pts} swd={swd} sz={220} accent={accent} /></div>
          <div className="mt-2 space-y-1 text-[9px]">{[['Interval', `${iD}°`], ['Tol', `${TOL}mm`], ['Rectify', rc > 0 ? `${rc}` : '0']].map(([l, v]) => (<div key={l} className="flex justify-between"><span className="text-muted">{l}</span><span className={`fm font-bold ${l === 'Rectify' && rc > 0 ? 'text-danger' : ''}`}>{v}</span></div>))}</div>
        </div>
        <div className="lg:col-span-2 bg-surface border border-line rounded-lg overflow-hidden">
          <div className="overflow-x-auto max-h-[280px] overflow-y-auto">
            <table className="w-full text-[10px]">
              <thead className="bg-base sticky top-0 z-10"><tr className="border-b border-line"><th className="p-1.5 text-left font-bold text-muted w-8">Pt</th><th className="p-1.5 text-center font-bold text-muted w-9">°</th><th className="p-1.5 text-center font-bold text-muted w-9">Vs</th><th className="p-1.5 text-center font-bold text-info">In</th><th className="p-1.5 text-center font-bold text-purple">Out</th><th className="p-1.5 text-center font-bold text-accent">SW In</th><th className="p-1.5 text-center font-bold text-accent">SW Out</th><th className="p-1.5 text-center font-bold text-muted w-8">St</th></tr></thead>
              <tbody>{swd.map(sw => (
                <tr key={sw.p} className={`border-b border-line/40 ${sw.nr ? 'bg-danger/5' : ''}`}>
                  <td className="p-1.5 fm font-bold">{sw.p}</td><td className="p-1.5 text-center text-muted fm">{sw.ang}°</td><td className="p-1.5 text-center text-muted fm">{sw.c}</td>
                  <td className="p-1"><input type="number" step="0.001" value={sw.iV !== null ? sw.iV : ''} onChange={e => hC(aF, 'inner', sw.p, e.target.value)} className="w-full p-1 rounded text-center fm text-[10px] inp" placeholder="0" /></td>
                  <td className="p-1"><input type="number" step="0.001" value={sw.oV !== null ? sw.oV : ''} onChange={e => hC(aF, 'outer', sw.p, e.target.value)} className="w-full p-1 rounded text-center fm text-[10px] inp" placeholder="0" /></td>
                  <td className="p-1.5 text-center fm">{sw.iD !== null ? <span className={Math.abs(sw.iD) > TOL ? 'text-danger font-bold' : Math.abs(sw.iD) > TOL * .7 ? 'text-accent' : 'text-success'}>{sw.iD > 0 ? '+' : ''}{sw.iD.toFixed(3)}</span> : <span className="text-line">--</span>}</td>
                  <td className="p-1.5 text-center fm">{sw.oD !== null ? <span className={Math.abs(sw.oD) > TOL ? 'text-danger font-bold' : Math.abs(sw.oD) > TOL * .7 ? 'text-accent' : 'text-success'}>{sw.oD > 0 ? '+' : ''}{sw.oD.toFixed(3)}</span> : <span className="text-line">--</span>}</td>
                  <td className="p-1.5 text-center">{sw.iD !== null || sw.oD !== null ? (sw.nr ? <span className="text-[7px] px-1 py-0.5 rounded bg-danger/15 text-danger font-bold">R</span> : <span className="text-[7px] px-1 py-0.5 rounded bg-success/15 text-success font-bold">OK</span>) : <span className="text-[7px] px-1 py-0.5 rounded bg-line text-muted">--</span>}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
      <div className="flex gap-2.5 mt-1">
        <button onClick={() => setSaved({ ...meas })} className="px-4 py-2.5 rounded-lg font-bold text-sm bg-surface border border-accent/40 text-accent hover:bg-accent/10 transition-all">SAVE DATA</button>
        <button onClick={calc} disabled={!valid} className={`flex-1 py-2.5 rounded-lg font-bold text-sm transition-all ${valid ? 'bp' : 'bg-line text-muted cursor-not-allowed'}`}>{valid ? 'CALCULATE SHORT WAVINESS' : 'Fill All Values'}</button>
      </div>
      {res && (
        <div className="mt-4 asi">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-4">
            {[['MAX SW IN', res.mI, +res.mI > TOL], ['MAX SW OUT', res.mO, +res.mO > TOL], ['MAX SW', res.mD, +res.mD > TOL], ['STATUS', res.st ? 'PASS' : 'FAIL', !res.st]].map(([l, v, bad], i) => (
              <div key={i} className="bg-surface border border-line rounded-lg p-2.5 text-center"><span className="block text-[9px] text-muted mb-0.5">{l}</span>{i < 3 ? <><span className={`text-base fm font-bold ${bad ? 'text-danger' : 'text-success'}`}>{v}</span><span className="text-[9px] text-muted ml-0.5">mm</span></> : <span className={`text-sm font-bold ${bad ? 'text-danger' : 'text-success'}`}>{v}</span>}</div>
            ))}
          </div>
          <div className="bg-surface border border-line rounded-lg p-3 mb-4"><h3 className="text-[10px] font-bold text-muted uppercase tracking-wider mb-2">SW Chart</h3><SWBar swd={swd} tol={TOL} h={155} /></div>
          {res.cors.length > 0 ? (
            <div className="bg-surface border border-danger/25 rounded-lg overflow-hidden">
              <div className="p-2.5 border-b border-line bg-danger/8"><h3 className="font-bold text-xs text-danger">Heating Correction ({res.tr} pts)</h3></div>
              <div className="p-3">
                <h4 className="text-[10px] font-bold text-accent uppercase mb-2">Where to Heat</h4>
                <div className="grid sm:grid-cols-2 gap-2 mb-4">{Object.entries(res.hm).map(([k, items]) => (
                  <div key={k} className="bg-base border border-line rounded-lg p-2.5">
                    <div className="flex items-center justify-between mb-1"><span className="font-bold text-xs text-accent">{k}</span><span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-danger/12 text-danger">HEAT</span></div>
                    <div className="text-[9px] text-muted space-y-0.5">{items.map((it, idx) => <div key={idx}>SW={it.d > 0 ? '+' : ''}{it.d.toFixed(3)} (Pt {it.p} vs {it.c})</div>)}</div>
                  </div>))}</div>
                <div className="overflow-x-auto"><table className="w-full text-[10px]"><thead className="bg-base/50"><tr><th className="p-1.5 text-left text-muted">Pt</th><th className="p-1.5 text-left text-muted">Vs</th><th className="p-1.5 text-left text-muted">Rad</th><th className="p-1.5 text-center text-muted">SW</th><th className="p-1.5 text-center text-muted">Heat</th></tr></thead>
                  <tbody>{res.cors.map((c, i) => <tr key={i} className="border-t border-line/40"><td className="p-1.5 fm font-bold">{c.p}</td><td className="p-1.5 fm text-muted">{c.c}</td><td className="p-1.5 text-muted">{c.r}</td><td className="p-1.5 text-center fm font-bold text-danger">{c.d > 0 ? '+' : ''}{c.d.toFixed(3)}</td><td className="p-1.5 text-center"><span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-danger/12 text-danger">Pt {c.hp}</span></td></tr>)}</tbody></table></div>
              </div>
            </div>
          ) : (
            <div className="bg-success/8 border border-success/25 rounded-lg p-4 text-center"><span className="text-success flex justify-center text-lg">✓</span><h3 className="font-bold text-success text-sm">All SW Within Tolerance</h3></div>
          )}
        </div>
      )}
    </div>
  )
}