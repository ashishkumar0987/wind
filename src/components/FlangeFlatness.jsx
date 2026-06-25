import { useState, useMemo, useCallback } from 'react'
import { useStore } from '../store/useStore'
import FlangeFlatnessForm from './FlangeFlatnessForm'

export default function FlangeFlatness({ pid, si, accent }) {
  const sKey = `flat_${pid}_${si}`
  const [pts, setPts] = useState(() => { 
    try { 
      return JSON.parse(localStorage.getItem(`${sKey}_pts`)) || 12 
    } catch { 
      return 12 
    } 
  })
  const [aF, setAF] = useState('bottom')
  const [saved, setSaved] = useStore(sKey, { bottom: {}, top: {} })
  const [meas, setMeas] = useState(saved)
  const [res, setRes] = useState(null)

  const TOL = 0.70, MI = 2.0, opts = [8, 12, 16, 20, 24, 28, 32, 36, 40], aS = 360 / pts

  const hC = useCallback((f, r, pt, v) => {
    const val = parseFloat(v)
    setMeas(pr => {
      const n = { ...pr }
      if (!n[f]) n[f] = {}
      if (!n[f][pt]) n[f][pt] = {}
      n[f][pt][r] = (isNaN(val) || v === '') ? null : Math.max(-MI, Math.min(MI, val))
      return n
    })
    setRes(null)
  }, [])

  const valid = useMemo(() => {
    const d = meas[aF] || {}
    for (let i = 1; i <= pts; i++) { 
      const it = d[i] || {}
      if (it.inner == null || isNaN(it.inner) || it.outer == null || isNaN(it.outer)) return false 
    }
    return true
  }, [meas, aF, pts])

  const save = useCallback(() => { 
    setSaved({ ...meas }) 
  }, [meas, setSaved])

  const calc = useCallback(() => {
    const d = meas[aF] || {}
    let vals = []
    for (let i = 1; i <= pts; i++) { 
      const it = d[i] || {}
      if (it.inner != null && !isNaN(it.inner)) vals.push(it.inner)
      if (it.outer != null && !isNaN(it.outer)) vals.push(it.outer)
    }
    if (vals.length < pts * 2) return
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length
    const max = Math.max(...vals), min = Math.min(...vals)
    const range = max - min
    setRes({ avg: avg.toFixed(3), range: range.toFixed(3), max: max.toFixed(3), min: min.toFixed(3) })
  }, [meas, aF, pts])

  const reset = useCallback(() => {
    setMeas({ bottom: {}, top: {} })
    setRes(null)
  }, [])

  return (
    <div className="space-y-4">
      <div className="bg-surface border border-line rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Flange Flatness</h2>
          <div className="flex items-center gap-2">
            <select value={pts} onChange={e => setPts(Number(e.target.value))} className="inp px-3 py-1.5 rounded text-sm">
              {opts.map(o => <option key={o} value={o}>{o} points</option>)}
            </select>
            <select value={aF} onChange={e => setAF(e.target.value)} className="inp px-3 py-1.5 rounded text-sm">
              <option value="bottom">Bottom Flange</option>
              <option value="top">Top Flange</option>
            </select>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium mb-2">Bottom Flange</h3>
            <div className="space-y-2">
              {Array.from({ length: pts }, (_, i) => (
                <div key={`b-${i+1}`} className="flex items-center gap-2">
                  <span className="w-8 text-xs font-mono text-muted">{i+1}</span>
                  <input type="number" step="0.1" placeholder="Inner" 
                    className="inp flex-1 px-2 py-1.5 rounded text-sm" 
                    value={meas.bottom?.[i+1]?.inner ?? ''} 
                    onChange={e => hC('bottom', 'inner', i+1, e.target.value)} />
                  <input type="number" step="0.1" placeholder="Outer" 
                    className="inp flex-1 px-2 py-1.5 rounded text-sm" 
                    value={meas.bottom?.[i+1]?.outer ?? ''} 
                    onChange={e => hC('bottom', 'outer', i+1, e.target.value)} />
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium mb-2">Top Flange</h3>
            <div className="space-y-2">
              {Array.from({ length: pts }, (_, i) => (
                <div key={`t-${i+1}`} className="flex items-center gap-2">
                  <span className="w-8 text-xs font-mono text-muted">{i+1}</span>
                  <input type="number" step="0.1" placeholder="Inner" 
                    className="inp flex-1 px-2 py-1.5 rounded text-sm" 
                    value={meas.top?.[i+1]?.inner ?? ''} 
                    onChange={e => hC('top', 'inner', i+1, e.target.value)} />
                  <input type="number" step="0.1" placeholder="Outer" 
                    className="inp flex-1 px-2 py-1.5 rounded text-sm" 
                    value={meas.top?.[i+1]?.outer ?? ''} 
                    onChange={e => hC('top', 'outer', i+1, e.target.value)} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button onClick={save} className="bp px-4 py-2 rounded font-medium text-sm">Save Data</button>
          <button onClick={calc} className="bp px-4 py-2 rounded font-medium text-sm">Calculate</button>
          <button onClick={reset} className="bp px-4 py-2 rounded font-medium text-sm">Reset</button>
        </div>

        {res && (
          <div className="mt-4 p-3 bg-base/50 rounded border border-line">
            <div className="grid grid-cols-4 gap-2 text-sm">
              <div><span className="text-muted">Average:</span> <span className="font-mono">{res.avg}mm</span></div>
              <div><span className="text-muted">Range:</span> <span className="font-mono">{res.range}mm</span></div>
              <div><span className="text-muted">Max:</span> <span className="font-mono">{res.max}mm</span></div>
              <div><span className="text-muted">Min:</span> <span className="font-mono">{res.min}mm</span></div>
            </div>
          </div>
        )}
      </div>

      {/* Detailed Flange Flatness Form - sec removed as it was undefined */}
      <FlangeFlatnessForm pid={pid} si={si} accent={accent} />
    </div>
  )
}