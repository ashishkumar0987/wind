import { useStore } from '../store/useStore'
import ImageUpload from './ImageUpload'

const DEFAULT_FORM = {
  sectionLength: { required: 30220, tolerance: '±15', m0: '', m90: '', m180: '', m270: '', difference: '', result: '' },
  parallelism: { tolerance: '±4', lMax: '', lMin: '', p: '', result: '' },
  eccentricity: { tolerance: 'Max.12 mm', diagonal1: '', diagonal2: '', difference: '', result: '' },
  weldToeDistance: {
    bottom: [ { location: '0°', measured: '', result: '' }, { location: '90°', measured: '', result: '' }, { location: '180°', measured: '', result: '' }, { location: '270°', measured: '', result: '' } ],
    top: [ { location: '0°', measured: '', result: '' }, { location: '90°', measured: '', result: '' }, { location: '180°', measured: '', result: '' }, { location: '270°', measured: '', result: '' } ]
  },
  bottomFlangeFlatness: [
    { description: 'Best Fit', tolerance: '1.5', measured: '', result: '' },
    { description: 'Short Waviness', tolerance: '0.75', measured: '', result: '' },
    { description: 'Taper Outside to Inside', tolerance: '-1.5', measured: '', result: '' }
  ],
  topFlangeFlatness: [
    { description: 'Best Fit', tolerance: '1.5', measured: '', result: '' },
    { description: 'Short Waviness', tolerance: '0.75', measured: '', result: '' },
    { description: 'Taper Outside to Inside', tolerance: '-1.5', measured: '', result: '' }
  ],
  finalVisual: { result: '' },
  remarks: ''
}

export default function SenvionDimensionalForm({ pid, si, accent }) {
  const sKey = `dim_senvion_${si}`
  const [formData, setFormData] = useStore(sKey, DEFAULT_FORM)

  const update = (path, value) => {
    setFormData(prev => {
      const next = JSON.parse(JSON.stringify(prev))
      const keys = path.split('.')
      let ref = next
      for (let i = 0; i < keys.length - 1; i++) ref = ref[keys[i]]
      ref[keys[keys.length - 1]] = value
      return next
    })
  }

  const calcResult = (val, tolStr) => {
    if (val === '' || val === null) return ''
    const num = parseFloat(val)
    if (isNaN(num)) return ''
    if (tolStr.includes('±')) { const t = parseFloat(tolStr.replace('±','')); return Math.abs(num) <= t ? 'OK' : 'NOT OK' }
    if (tolStr.includes('Max.')) { const t = parseFloat(tolStr.replace('Max.','')); return num <= t ? 'OK' : 'NOT OK' }
    if (tolStr.startsWith('-')) { const t = parseFloat(tolStr); return num <= t ? 'OK' : 'NOT OK' }
    return Math.abs(num) <= parseFloat(tolStr) ? 'OK' : 'NOT OK'
  }

  const r = (pass) => pass === 'OK' ? 'text-success' : pass === 'NOT OK' ? 'text-danger' : 'text-muted'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-line">
        <div>
          <h2 className="text-xl font-bold mb-1">DIMENSIONAL INSPECTION</h2>
          <div className="flex items-center gap-4 text-xs text-muted">
            <span>Format: GWPL-SEN-F-14</span>
            <span>Section: S{si + 1}</span>
          </div>
        </div>
        <div className="text-right text-xs">
          <div className="font-medium">SENVION WIND TECHNOLOGY PVT. LTD.</div>
          <div className="text-muted">Supplier: GLOBAL WIND POWER LTD.</div>
        </div>
      </div>

      {/* Section Length */}
      <div>
        <h3 className="font-bold mb-2">1. Section Length (mm)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-line">
            <thead><tr className="bg-base/30">
              <th className="border border-line p-2">Required</th>
              <th className="border border-line p-2">Tol</th>
              <th className="border border-line p-2">0°</th>
              <th className="border border-line p-2">90°</th>
              <th className="border border-line p-2">180°</th>
              <th className="border border-line p-2">270°</th>
              <th className="border border-line p-2">Diff</th>
              <th className="border border-line p-2">Result</th>
            </tr></thead>
            <tbody><tr>
              <td className="border border-line p-2 font-bold text-center">{formData.sectionLength.required}</td>
              <td className="border border-line p-2 text-center">{formData.sectionLength.tolerance}</td>
              {['m0','m90','m180','m270'].map(k => (
                <td key={k} className="border border-line p-1"><input type="number" step="0.1" value={formData.sectionLength[k] || ''} onChange={e => update(`sectionLength.${k}`, e.target.value)} className="w-full inp px-1 py-1 text-center text-xs" /></td>
              ))}
              <td className="border border-line p-2 text-center font-bold">{formData.sectionLength.difference || '-'}</td>
              <td className="border border-line p-2 text-center font-bold"><span className={r(formData.sectionLength.result)}>{formData.sectionLength.result || '—'}</span></td>
            </tr></tbody>
          </table>
        </div>
      </div>

      {/* Parallelism */}
      <div>
        <h3 className="font-bold mb-2">2. Parallelism of Flange (mm)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-line">
            <thead><tr className="bg-base/30">
              <th className="border border-line p-2">Tol</th>
              <th className="border border-line p-2">L max</th>
              <th className="border border-line p-2">L min</th>
              <th className="border border-line p-2">P (Diff)</th>
              <th className="border border-line p-2">Result</th>
            </tr></thead>
            <tbody><tr>
              <td className="border border-line p-2 text-center">{formData.parallelism.tolerance}</td>
              <td className="border border-line p-1"><input type="number" step="0.1" value={formData.parallelism.lMax || ''} onChange={e => update('parallelism.lMax', e.target.value)} className="w-full inp px-1 py-1 text-center text-xs" /></td>
              <td className="border border-line p-1"><input type="number" step="0.1" value={formData.parallelism.lMin || ''} onChange={e => update('parallelism.lMin', e.target.value)} className="w-full inp px-1 py-1 text-center text-xs" /></td>
              <td className="border border-line p-2 text-center font-bold">{formData.parallelism.p || '-'}</td>
              <td className="border border-line p-2 text-center font-bold"><span className={r(formData.parallelism.result)}>{formData.parallelism.result || '—'}</span></td>
            </tr></tbody>
          </table>
        </div>
      </div>

      {/* Eccentricity */}
      <div>
        <h3 className="font-bold mb-2">3. Eccentricity (mm)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-line">
            <thead><tr className="bg-base/30">
              <th className="border border-line p-2">Tol</th>
              <th className="border border-line p-2">Diagonal 1</th>
              <th className="border border-line p-2">Diagonal 2</th>
              <th className="border border-line p-2">Difference</th>
              <th className="border border-line p-2">Result</th>
            </tr></thead>
            <tbody><tr>
              <td className="border border-line p-2 text-center">{formData.eccentricity.tolerance}</td>
              <td className="border border-line p-1"><input type="number" step="0.1" value={formData.eccentricity.diagonal1 || ''} onChange={e => update('eccentricity.diagonal1', e.target.value)} className="w-full inp px-1 py-1 text-center text-xs" /></td>
              <td className="border border-line p-1"><input type="number" step="0.1" value={formData.eccentricity.diagonal2 || ''} onChange={e => update('eccentricity.diagonal2', e.target.value)} className="w-full inp px-1 py-1 text-center text-xs" /></td>
              <td className="border border-line p-2 text-center font-bold">{formData.eccentricity.difference || '-'}</td>
              <td className="border border-line p-2 text-center font-bold"><span className={r(formData.eccentricity.result)}>{formData.eccentricity.result || '—'}</span></td>
            </tr></tbody>
          </table>
        </div>
      </div>

      {/* Weld Toe Distance */}
      <div>
        <h3 className="font-bold mb-2">4. Weld Toe Distance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {['bottom', 'top'].map(flange => (
            <div key={flange}>
              <h4 className="font-medium mb-1 capitalize text-xs">{flange} Flange</h4>
              <table className="w-full text-xs border border-line">
                <thead><tr className="bg-base/30">
                  <th className="border border-line p-1.5">Loc</th>
                  <th className="border border-line p-1.5">Measured</th>
                  <th className="border border-line p-1.5">Result</th>
                </tr></thead>
                <tbody>
                  {formData.weldToeDistance[flange].map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-line p-1.5 text-center">{item.location}</td>
                      <td className="border border-line p-1"><input type="number" step="0.1" value={item.measured || ''} onChange={e => update(`weldToeDistance.${flange}.${idx}.measured`, e.target.value)} className="w-full inp px-1 py-1 text-center text-xs" /></td>
                      <td className="border border-line p-1.5 text-center font-bold"><span className={r(item.result)}>{item.result || '—'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>

      {/* Flange Flatness */}
      {['bottomFlangeFlatness', 'topFlangeFlatness'].map(section => (
        <div key={section}>
          <h3 className="font-bold mb-2">{section === 'bottomFlangeFlatness' ? '5. Bottom' : '6. Top'} Flange Flatness</h3>
          <table className="w-full text-xs border border-line">
            <thead><tr className="bg-base/30">
              <th className="border border-line p-2">Description</th>
              <th className="border border-line p-2">Tolerance</th>
              <th className="border border-line p-2">Measured</th>
              <th className="border border-line p-2">Result</th>
            </tr></thead>
            <tbody>
              {formData[section].map((item, idx) => (
                <tr key={idx}>
                  <td className="border border-line p-2 font-medium">{item.description}</td>
                  <td className="border border-line p-2 text-center">{item.tolerance}</td>
                  <td className="border border-line p-1"><input type="number" step="0.01" value={item.measured || ''} onChange={e => update(`${section}.${idx}.measured`, e.target.value)} className="w-full inp px-1 py-1 text-center text-xs" /></td>
                  <td className="border border-line p-2 text-center font-bold"><span className={r(item.result)}>{item.result || '—'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {/* Remarks */}
      <div>
        <h3 className="font-bold mb-2">Remarks</h3>
        <textarea value={formData.remarks || ''} onChange={e => update('remarks', e.target.value)} className="w-full inp p-2 text-sm rounded" rows="3" />
      </div>

      <ImageUpload pid={pid} si={si} topic="dim_img" label="Upload measurement images" />
    </div>
  )
}