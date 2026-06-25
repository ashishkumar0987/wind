import { useState } from 'react'
import { useStore } from '../store/useStore'
import { DIM_FIELDS } from '../data/towerConfig'
import ImageUpload from './ImageUpload'
import SenvionDimensionalForm from './SenvionDimensionalForm'
import VenwindFinalReport from './VenwindFinalReport'

export default function FinalDimensional({ pid, si, sec, accent }) {
  const sKey = `dim_${pid}_${si}`
  const [data, setData] = useStore(sKey, {})
  const fields = DIM_FIELDS[sec.num] || DIM_FIELDS[5]

  const isSenvionSection4 = pid === 'senvion' && sec.num === 4
  const isVenwind = pid === 'venwind'

  const [showForm, setShowForm] = useState(false)

  const handleInputChange = (key, val) => {
    const v = parseFloat(val)
    setData(prev => ({ ...prev, [key]: (isNaN(v) || val === '') ? null : v }))
  }

  const results = fields.map(f => {
    const v = data[f.key]
    if (v == null || isNaN(v)) return { ...f, value: null, pass: null }
    return { ...f, value: v, pass: f.check(v) }
  })

  const filled = results.filter(r => r.value !== null).length
  const passed = results.filter(r => r.pass === true).length
  const failed = results.filter(r => r.pass === false).length
  const allDone = filled === fields.length

  return (
    <div>
      {isVenwind ? (
        <VenwindFinalReport pid={pid} si={si} sec={sec} accent={accent} />
      ) : isSenvionSection4 ? (
        <SenvionDimensionalForm pid={pid} si={si} sec={sec} accent={accent} />
      ) : (
        <div className="bg-surface border border-line rounded-lg p-4 mb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-bold text-lg">Final Dimensional - Section {sec.num}</h2><p className="text-[10px] text-muted">Thk: {sec.thickness}mm | Bot Ø: {sec.botD} | Top Ø: {sec.topD}</p></div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="px-2 py-0.5 rounded bg-success/12 text-success font-bold">{passed} PASS</span>
              {failed > 0 && <span className="px-2 py-0.5 rounded bg-danger/12 text-danger font-bold">{failed} FAIL</span>}
              <span className="px-2 py-0.5 rounded bg-muted/12 text-muted font-bold">{filled}/{fields.length} DONE</span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {fields.map(f => (
              <div key={f.key} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium w-32">{f.label}</span>
                    <span className="text-xs text-muted w-16">{f.unit}</span>
                    <span className="text-xs text-muted w-16">{f.tol}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-48">
                  <input type="number" step="0.1" 
                    className="inp w-24 px-2 py-1.5 rounded text-sm" 
                    value={data[f.key] || ''} 
                    onChange={e => handleInputChange(f.key, e.target.value)} />
                  <span className="text-xs text-muted">{data[f.key] || '-'}</span>
                </div>
                <div className="w-8">
                  {data[f.key] != null && (
                    <span className={`text-xs font-bold ${f.check(data[f.key]) ? 'text-success' : 'text-danger'}`}>
                      {f.check(data[f.key]) ? '✓' : '✗'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isVenwind && (
        <ImageUpload pid={pid} si={si} topic="dim_img" label="Upload measurement images" />
      )}
    </div>
  )
}