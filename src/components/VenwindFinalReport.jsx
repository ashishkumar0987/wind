import { useStore } from '../store/useStore'
import {
  VENWIND_LENGTH_REF,
  VENWIND_FD_SECTIONS,
  OVALITY_ANGLES,
  WELD_ANGLES,
  en10029ClassC,
} from '../data/towerConfig'
import ImageUpload from './ImageUpload'

const NumInput = ({ value, onChange, step = 0.1, w = 'w-24' }) => (
  <input
    type="number"
    step={step}
    className={`inp ${w} px-2 py-1 rounded text-sm text-center`}
    value={value ?? ''}
    onChange={onChange}
  />
)

const Badge = ({ pass }) => {
  if (pass === null || pass === undefined) return <span className="text-xs text-muted">—</span>
  return pass
    ? <span className="text-[10px] px-1.5 py-0.5 rounded bg-success/15 text-success font-bold">OK</span>
    : <span className="text-[10px] px-1.5 py-0.5 rounded bg-danger/15 text-danger font-bold">NG</span>
}

const SectionCard = ({ title, subtitle, children }) => (
  <div className="bg-surface border border-line rounded-lg p-4">
    <h3 className="font-semibold text-sm mb-1">{title}</h3>
    {subtitle && <p className="text-[10px] text-muted mb-3">{subtitle}</p>}
    {!subtitle && <div className="mb-3" />}
    {children}
  </div>
)

export default function VenwindFinalReport({ pid, si, sec, accent }) {
  const sKey = `fd_${pid}_${si}`
  const [data, setData] = useStore(sKey, {})

  const cfg = VENWIND_FD_SECTIONS[sec.num] || VENWIND_FD_SECTIONS[2]

  const s = (key, val) => {
    const v = val === '' ? null : isNaN(parseFloat(val)) ? null : parseFloat(val)
    setData(prev => ({ ...prev, [key]: v }))
  }
  const sd = (key, val) => setData(prev => ({ ...prev, [key]: val }))
  const g = key => data[key] ?? null

  const inp = (key, step, w) => (
    <NumInput value={g(key)} onChange={e => s(key, e.target.value)} step={step} w={w} />
  )

  // 1.1 Overall Length
  const ol1 = ['ol_s1_aa','ol_s1_bb','ol_s1_cc','ol_s1_dd']
  const ol2 = ['ol_s2_aa','ol_s2_bb','ol_s2_cc','ol_s2_dd']
  const olAll = [...ol1, ...ol2].map(g).filter(v => v !== null)
  const olMax = olAll.length ? Math.max(...olAll) : null
  const olMin = olAll.length ? Math.min(...olAll) : null
  const olDiff = olMax !== null && olMin !== null ? Math.abs(olMax - olMin) : null
  const olPass = olDiff !== null ? olDiff <= 5 : null

  // 1.2 Length (B)
  const lenB = Array.from({ length: 8 }, (_, i) => `len_b_${i + 1}`)
  const lenBV = lenB.map(g).filter(v => v !== null)
  const lenDiff = lenBV.length >= 2 ? Math.max(...lenBV) - Math.min(...lenBV) : null
  const lenPass = lenDiff !== null ? lenDiff <= 5 : null

  // 1.3 Diagonal (A)
  const dg1 = ['dg_s1_ac','dg_s1_bd','dg_s1_ca','dg_s1_db']
  const dg2 = ['dg_s2_ac','dg_s2_bd','dg_s2_ca','dg_s2_db']
  const dgAll = [...dg1, ...dg2].map(g).filter(v => v !== null)
  const dgMax = dgAll.length ? Math.max(...dgAll) : null
  const dgMin = dgAll.length ? Math.min(...dgAll) : null
  const concDiff = dgMax !== null && dgMin !== null ? Math.abs(dgMax - dgMin) : null
  const concPass = concDiff !== null ? concDiff <= 5 : null

  // 1.4 Ovality
  const ovalRes = cfg.shells.map((sh, si) => {
    const vals = OVALITY_ANGLES.map((_, ai) => g(`oval_${si}_${ai}`)).filter(v => v !== null)
    if (vals.length < 2) return { sh, ovality: null, pass: null }
    const mx = Math.max(...vals), mn = Math.min(...vals)
    const ovality = ((mx - mn) / sh.dia) * 1000
    return { sh, ovality: +ovality.toFixed(2), pass: ovality <= 5 }
  })

  // 1.5/1.6 Flatness / Tiltness
  const flatCfg = [
    {
      key: 'bot', label: 'BOTTOM FLANGE',
      fPass: v => v !== null && v < 2, tPass: () => null, f30Pass: v => v !== null && v < 1,
    },
    {
      key: 'mid', label: 'L FLANGE (MIDDLE)',
      fPass: v => v !== null && v < 2, tPass: v => v !== null && v < -1, f30Pass: v => v !== null && v < 1,
    },
    {
      key: 'top', label: 'TOP FLANGE',
      fPass: v => v !== null && v < 0.5, tPass: v => v !== null && v >= -0.5 && v <= 0, f30Pass: () => null,
    },
  ]

  const flatResults = flatCfg.map(fc => {
    const fv = g(`flat_${fc.key}_f`)
    const tv = g(`flat_${fc.key}_t`)
    const f30v = g(`flat_${fc.key}_30`)
    const fp = fc.fPass(fv)
    const tp = fc.tPass(tv)
    const f30p = fc.f30Pass(f30v)
    const anyNull = fv === null && tv === null && f30v === null
    const allPass = [fp, tp, f30p].filter(v => v !== null).every(Boolean)
    return { ...fc, fv, tv, f30v, fp, tp, f30p, anyNull, allPass }
  })

  // 1.7 Weld Toe Distance
  const weldBot = WELD_ANGLES.map((_, i) => `weld_bot_${[0,90,180,270][i]}`)
  const weldTop = WELD_ANGLES.map((_, i) => `weld_top_${[0,90,180,270][i]}`)
  const weldAll = [...weldBot, ...weldTop].map(g).filter(v => v !== null)
  const weldMin = weldAll.length ? Math.min(...weldAll) : null
  const weldPass = weldAll.length ? weldAll.every(v => v > 3) : null

  // 1.8 Plate Thickness
  const thickRes = cfg.requiredThickness.map((req, i) => {
    const actual = g(`thick_${i}`)
    if (actual === null) return { req, actual: null, tol: en10029ClassC(req), pass: null }
    const tol = en10029ClassC(req)
    return { req, actual, tol, pass: actual >= req + tol }
  })

  // overall summary
  const checks = [
    olPass, lenPass, concPass, weldPass,
    ...ovalRes.map(r => r.pass),
    ...flatResults.map(r => r.anyNull ? null : r.allPass),
    ...thickRes.map(r => r.pass),
  ].filter(v => v !== null && v !== undefined)
  const totalPass = checks.filter(Boolean).length
  const totalFail = checks.length - totalPass

  return (
    <div className="space-y-4">

      {/* HEADER */}
      <div className="bg-surface border border-line rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <h2 className="font-bold text-lg tracking-wide">FINAL DIMENSION REPORT</h2>
          <div className="flex items-center gap-2 text-[10px]">
            <span className="px-2 py-0.5 rounded bg-success/12 text-success font-bold">{totalPass} PASS</span>
            {totalFail > 0 && <span className="px-2 py-0.5 rounded bg-danger/12 text-danger font-bold">{totalFail} FAIL</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
          <span>Format No.: <b className="text-fg">GWPL-VRPL-F-018</b></span>
          <span>Rev.00 &amp; Date: <b className="text-fg">23.02.2026</b></span>
          <span>Section: <b className="text-fg">{cfg.label}</b></span>
          <span>Drg Length: <b className="text-fg">{cfg.drawingLength} (±{cfg.lengthTol}mm)</b></span>
        </div>
      </div>

      {/* LENGTH REFERENCE TABLE */}
      <div className="bg-surface border border-line rounded-lg p-4">
        <h3 className="font-semibold text-sm mb-2">Section Lengths (As per Drg)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left py-1.5 px-3">Section Type</th>
                <th className="text-left py-1.5 px-3">As per Drg Length</th>
              </tr>
            </thead>
            <tbody>
              {VENWIND_LENGTH_REF.map((r, i) => (
                <tr key={i} className={`border-b border-line/50 ${r.label === cfg.label ? 'bg-accent/5 font-semibold' : ''}`}>
                  <td className="py-1 px-3">{r.label}</td>
                  <td className="py-1 px-3">{r.length} (± {r.tol}mm)</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1.1 OVERALL LENGTH */}
      <SectionCard title="1.1 Overall Length (mm)" subtitle="Parallelism ≤ 5mm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left py-1.5 px-2 w-24" />
                <th className="py-1.5 px-2">Aa</th>
                <th className="py-1.5 px-2">Bb</th>
                <th className="py-1.5 px-2">Cc</th>
                <th className="py-1.5 px-2">Dd</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line/50">
                <td className="py-1.5 px-2 font-medium">STATUS-1</td>
                {ol1.map(k => <td key={k} className="py-1 px-1">{inp(k, 1, 'w-full')}</td>)}
              </tr>
              <tr>
                <td className="py-1.5 px-2 font-medium">STATUS-2</td>
                {ol2.map(k => <td key={k} className="py-1 px-1">{inp(k, 1, 'w-full')}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs">
          <span>Max: <b>{olMax ?? '—'}</b></span>
          <span>Min: <b>{olMin ?? '—'}</b></span>
          <span>Diff: <b className={olPass === false ? 'text-danger' : ''}>{olDiff !== null ? olDiff.toFixed(1) : '—'}</b></span>
          <Badge pass={olPass} />
        </div>
      </SectionCard>

      {/* 1.2 LENGTH (B) */}
      <SectionCard title="1.2 Length (B) (mm)">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {lenB.map((k, i) => (
            <div key={k} className="flex items-center gap-2">
              <span className="text-xs text-muted w-8">P{i + 1}</span>
              {inp(k, 1, 'w-full')}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs">
          <span>Diff: <b className={lenPass === false ? 'text-danger' : ''}>{lenDiff !== null ? lenDiff.toFixed(1) : '—'}</b></span>
          <Badge pass={lenPass} />
        </div>
      </SectionCard>

      {/* 1.3 DIAGONAL (A) */}
      <SectionCard title="1.3 Diagonal (A) (mm)" subtitle="Concentricity ≤ 5mm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left py-1.5 px-2 w-24" />
                <th className="py-1.5 px-2">Ac</th>
                <th className="py-1.5 px-2">Bd</th>
                <th className="py-1.5 px-2">Ca</th>
                <th className="py-1.5 px-2">Db</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line/50">
                <td className="py-1.5 px-2 font-medium">STATUS-1</td>
                {dg1.map(k => <td key={k} className="py-1 px-1">{inp(k, 1, 'w-full')}</td>)}
              </tr>
              <tr>
                <td className="py-1.5 px-2 font-medium">STATUS-2</td>
                {dg2.map(k => <td key={k} className="py-1 px-1">{inp(k, 1, 'w-full')}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs">
          <span>Max: <b>{dgMax ?? '—'}</b></span>
          <span>Min: <b>{dgMin ?? '—'}</b></span>
          <span>Concentricity Diff: <b className={concPass === false ? 'text-danger' : ''}>{concDiff !== null ? concDiff.toFixed(1) : '—'}</b></span>
          <Badge pass={concPass} />
        </div>
      </SectionCard>

      {/* 1.4 OVALITY */}
      {cfg.shells.length > 0 && (
        <SectionCard title="1.4 Ovality" subtitle="Shell ≤ 5‰ of DIA · Flanges ≤ 3mm · Spec EN Q/GW 202005-2024">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-line">
                  <th className="text-left py-1.5 px-2 min-w-[140px]">Location &amp; Dia</th>
                  {OVALITY_ANGLES.map(a => <th key={a} className="py-1.5 px-1">{a}</th>)}
                  <th className="py-1.5 px-2">Ovality (‰)</th>
                  <th className="py-1.5 px-2">Result</th>
                </tr>
              </thead>
              <tbody>
                {cfg.shells.map((sh, si) => (
                  <tr key={si} className="border-b border-line/50">
                    <td className="py-1.5 px-2 font-medium">{sh.name} (ID {sh.dia})</td>
                    {OVALITY_ANGLES.map((_, ai) => (
                      <td key={ai} className="py-1 px-0.5">{inp(`oval_${si}_${ai}`, 0.1, 'w-full')}</td>
                    ))}
                    <td className="py-1.5 px-2 text-center font-bold">{ovalRes[si]?.ovality ?? '—'}</td>
                    <td className="py-1.5 px-2 text-center"><Badge pass={ovalRes[si]?.pass} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* 1.5 TOLERANCE TABLE */}
      <SectionCard title="1.5 Flatness / Tiltness — Tolerances">
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left py-1.5 px-2" />
                <th className="py-1.5 px-2" colSpan={3}>Bottom (Bot Flange)</th>
                <th className="py-1.5 px-2" colSpan={3}>Middle (L Flange)</th>
                <th className="py-1.5 px-2" colSpan={2}>Top (Top Flange)</th>
              </tr>
              <tr className="border-b border-line/60">
                <th className="text-left py-1 px-2" />
                <th className="py-1 px-2">Flatness</th>
                <th className="py-1 px-2">Tilt</th>
                <th className="py-1 px-2">Within 30°</th>
                <th className="py-1 px-2">Flatness</th>
                <th className="py-1 px-2">Tilt</th>
                <th className="py-1 px-2">Within 30°</th>
                <th className="py-1 px-2">Flatness</th>
                <th className="py-1 px-2">Tilt</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-1.5 px-2 font-medium">Limit</td>
                <td className="py-1.5 px-2">&lt;2mm</td>
                <td className="py-1.5 px-2">NA</td>
                <td className="py-1.5 px-2">&lt;1mm</td>
                <td className="py-1.5 px-2">&lt;2mm</td>
                <td className="py-1.5 px-2">&lt;−1mm</td>
                <td className="py-1.5 px-2">&lt;1mm</td>
                <td className="py-1.5 px-2">&lt;0.5mm</td>
                <td className="py-1.5 px-2">0 to −0.5mm</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 1.6 ACTUAL FLATNESS / TILTNESS */}
      <SectionCard title="1.6 Actual Flatness / Tiltness Values">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left py-1.5 px-2 min-w-[120px]">Flange Position</th>
                <th className="py-1.5 px-2">Date</th>
                <th className="py-1.5 px-2">Flatness (mm)</th>
                <th className="py-1.5 px-2">Tilt −/+ (mm)</th>
                <th className="py-1.5 px-2">Within 30° (I/O)</th>
                <th className="py-1.5 px-2">Result</th>
              </tr>
            </thead>
            <tbody>
              {flatResults.map(fr => (
                <tr key={fr.key} className="border-b border-line/50">
                  <td className="py-1.5 px-2 font-medium">{fr.label}</td>
                  <td className="py-1 px-1">
                    <input type="date"
                      className="inp w-full px-1.5 py-1 rounded text-[11px]"
                      value={g(`flat_${fr.key}_date`) ?? ''}
                      onChange={e => sd(`flat_${fr.key}_date`, e.target.value)}
                    />
                  </td>
                  <td className="py-1 px-1">{inp(`flat_${fr.key}_f`, 0.01, 'w-20')}</td>
                  <td className="py-1 px-1">
                    {fr.key === 'bot' ? <span className="text-[10px] text-muted">NA</span> : inp(`flat_${fr.key}_t`, 0.01, 'w-20')}
                  </td>
                  <td className="py-1 px-1">
                    {fr.key === 'top' ? <span className="text-[10px] text-muted">NA</span> : inp(`flat_${fr.key}_30`, 0.01, 'w-20')}
                  </td>
                  <td className="py-1.5 px-2 text-center">
                    {fr.anyNull ? <span className="text-xs text-muted">—</span> : <Badge pass={fr.allPass} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 1.7 WELD TOE DISTANCE */}
      <SectionCard title="1.7 Weld Toe Distance" subtitle="Must be > 3mm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left py-1.5 px-2">Flange Weld</th>
                {WELD_ANGLES.map(a => <th key={a} className="py-1.5 px-2">{a}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line/50">
                <td className="py-1.5 px-2 font-medium">Bot Flange CS</td>
                {weldBot.map(k => <td key={k} className="py-1 px-1">{inp(k, 0.1, 'w-full')}</td>)}
              </tr>
              <tr>
                <td className="py-1.5 px-2 font-medium">Top Flange CS</td>
                {weldTop.map(k => <td key={k} className="py-1 px-1">{inp(k, 0.1, 'w-full')}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs">
          <span>Min Value: <b className={weldPass === false ? 'text-danger' : ''}>{weldMin ?? '—'}</b></span>
          <span>Requirement: &gt;3mm</span>
          <Badge pass={weldPass} />
        </div>
      </SectionCard>

      {/* 1.8 PLATE THICKNESS */}
      {cfg.requiredThickness.length > 0 && (
        <SectionCard title="1.8 Actual Plate Thickness (mm)" subtitle="Tolerances per EN 10029 Table-1 Class-C">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-line">
                  <th className="text-left py-1.5 px-2">Shell Position</th>
                  {cfg.shells.map((sh, i) => <th key={i} className="py-1.5 px-2">{sh.id}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line/50">
                  <td className="py-1.5 px-2 font-medium">Required</td>
                  {cfg.requiredThickness.map((t, i) => <td key={i} className="py-1.5 px-2 text-center font-semibold">{t}</td>)}
                </tr>
                <tr className="border-b border-line/50">
                  <td className="py-1.5 px-2 font-medium">Actual</td>
                  {cfg.requiredThickness.map((_, i) => (
                    <td key={i} className="py-1 px-1">{inp(`thick_${i}`, 0.1, 'w-full')}</td>
                  ))}
                </tr>
                <tr className="border-b border-line/50">
                  <td className="py-1.5 px-2 font-medium text-muted">Tol (Class-C)</td>
                  {thickRes.map((r, i) => <td key={i} className="py-1.5 px-2 text-center text-muted">{r.tol}</td>)}
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-medium">Result</td>
                  {thickRes.map((r, i) => (
                    <td key={i} className="py-1.5 px-2 text-center"><Badge pass={r.pass} /></td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* INSTRUMENTS */}
      <div className="bg-surface border border-line rounded-lg p-4">
        <h3 className="font-semibold text-sm mb-2">Instruments Used</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs">
          <div><span className="text-muted">1.1–1.3:</span> 30M &amp; 50M Tape (GWPL-50MT-01 / GWPL-30MT-14)</div>
          <div><span className="text-muted">1.4:</span> Laser Distance Meter</div>
          <div><span className="text-muted">1.5–1.6:</span> Easy Laser E915 (E910)</div>
          <div><span className="text-muted">1.7:</span> Scale (CRK/SC/007)</div>
          <div><span className="text-muted">1.8:</span> Ultrasonic Thickness Gauge</div>
        </div>
      </div>

      {/* IMAGE UPLOAD */}
      <ImageUpload pid={pid} si={si} topic="fd_img" label="Upload FD measurement images" />
    </div>
  )
}