export const TC = {
  senvion_2xm: { id:'senvion_2xm', name:'SENVION 2XM', code:'SNV-2XM', color:'#60a5fa', type:'TUBULAR', hasSW:true, botD:4500, topD:2950, secs:[{l:11500,t:48},{l:14200,t:40},{l:16200,t:33},{l:18100,t:27},{l:20000,t:22}] },
  senvion_4xm: { id:'senvion_4xm', name:'SENVION 4XM', code:'SNV-4XM', color:'#38bdf8', type:'TUBULAR', hasSW:true, botD:4500, topD:2950, secs:[{l:11500,t:48},{l:14200,t:40},{l:16200,t:33},{l:18100,t:27},{l:20000,t:22}] },
  
  // ✅ INOX MEIN AB 6 SECTIONS HAI
  inox:        { id:'inox',        name:'INOX',        code:'INX-2024', color:'#4ade80', type:'TUBULAR', hasSW:false, botD:4350, topD:2800, secs:[{l:11000,t:46},{l:13800,t:38},{l:15800,t:32},{l:17800,t:26},{l:18600,t:22},{l:19600,t:18}] },
  
  // ✅ JSW PROJECT ADD KIYA (5 SECTIONS)
  jsw:         { id:'jsw',         name:'JSW',         code:'JSW-2024', color:'#f97316', type:'TUBULAR', hasSW:false, botD:4400, topD:2850, secs:[{l:12000,t:45},{l:14500,t:38},{l:16500,t:32},{l:18500,t:26},{l:20500,t:20}] },
  
  acme:        { id:'acme',        name:'ACME SANY',   code:'ACM-2024',color:'#e8a045', type:'HYBRID', hasSW:false, botD:4600, topD:3050, secs:[{l:16140,t:55},{l:18760,t:48},{l:21000,t:42},{l:25480,t:36},{l:27720,t:30},{l:28000,t:25}] },
  venwind:     { id:'venwind',     name:'VENWIND',     code:'VNW-2024', color:'#f472b6', type:'TUBULAR', hasSW:false, botD:4200, topD:2700, secs:[{l:14240,t:48},{l:18480,t:40},{l:19600,t:34},{l:24920,t:28},{l:24640,t:23},{l:25000,t:19}] },
  invision:    { id:'invision',    name:'INVISION',    code:'INV-2024',color:'#a78bfa', type:'SMART',   hasSW:false, botD:4450, topD:2900, secs:[{l:11200,t:47},{l:14000,t:39},{l:16000,t:32},{l:18000,t:26},{l:19800,t:21}] },
}

export function buildSections(pid) {
  const c = TC[pid]; if (!c) return []
  const tH = c.secs.reduce((a, s) => a + s.l, 0)
  const mT = Math.max(...c.secs.map(s => s.t))
  let h = 0
  return c.secs.map((s, i) => {
    const bD = c.botD - (c.botD - c.topD) * (h / tH)
    h += s.l
    const tD = c.botD - (c.botD - c.topD) * (h / tH)
    const avg = ((bD + tD) / 2) / 1000
    return {
      num: i + 1, length: s.l, botD: Math.round(bD), topD: Math.round(tD),
      botC: Math.round(bD * Math.PI), topC: Math.round(tD * Math.PI),
      thickness: s.t, weight: Math.round(Math.PI * avg * (s.l / 1000) * (s.t / 1000) * 7850),
      pctThk: Math.round(s.t / mT * 100), totalH: tH
    }
  })
}

export const SHELL_LEN_TOL = {
  acme: { 1: 14, 2: 14, 3: 16, 4: 16, 5: 16, 6: 16 },
  venwind: { 1: 14, 2: 14, 3: 16, 4: 16, 5: 16, 6: 16 }
}

export const DIM_FIELDS = {
  1: [
    { key:'shellLen', label:'Shell Length', unit:'mm', tol:'±3.0', check: v => Math.abs(v) <= 3 },
    { key:'orBot', label:'Out of Roundness - Bottom', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'orTop', label:'Out of Roundness - Top', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'straight', label:'Straightness', unit:'mm', tol:'≤10.0', check: v => v <= 10 },
    { key:'diagBot', label:'Bot Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'diagTop', label:'Top Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'weldMis', label:'Weld Misalignment', unit:'mm', tol:'≤2.0', check: v => v <= 2 },
    { key:'flangeTilt', label:'Flange Tilt', unit:'mm', tol:'≤1.0', check: v => v <= 1 },
  ],
  2: [
    { key:'shellLen', label:'Shell Length', unit:'mm', tol:'±3.0', check: v => Math.abs(v) <= 3 },
    { key:'orBot', label:'Out of Roundness - Bottom', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'orTop', label:'Out of Roundness - Top', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'straight', label:'Straightness', unit:'mm', tol:'≤10.0', check: v => v <= 10 },
    { key:'diagBot', label:'Bot Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'diagTop', label:'Top Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'weldMis', label:'Weld Misalignment', unit:'mm', tol:'≤2.0', check: v => v <= 2 },
  ],
  3: [
    { key:'shellLen', label:'Shell Length', unit:'mm', tol:'±3.0', check: v => Math.abs(v) <= 3 },
    { key:'orBot', label:'Out of Roundness - Bottom', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'orTop', label:'Out of Roundness - Top', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'straight', label:'Straightness', unit:'mm', tol:'≤10.0', check: v => v <= 10 },
    { key:'diagBot', label:'Bot Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'diagTop', label:'Top Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'weldMis', label:'Weld Misalignment', unit:'mm', tol:'≤2.0', check: v => v <= 2 },
  ],
  4: [
    { key:'shellLen', label:'Shell Length', unit:'mm', tol:'±3.0', check: v => Math.abs(v) <= 3 },
    { key:'orBot', label:'Out of Roundness - Bottom', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'orTop', label:'Out of Roundness - Top', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'straight', label:'Straightness', unit:'mm', tol:'≤10.0', check: v => v <= 10 },
    { key:'diagBot', label:'Bot Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'diagTop', label:'Top Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'weldMis', label:'Weld Misalignment', unit:'mm', tol:'≤2.0', check: v => v <= 2 },
  ],
  5: [
    { key:'shellLen', label:'Shell Length', unit:'mm', tol:'±3.0', check: v => Math.abs(v) <= 3 },
    { key:'orBot', label:'Out of Roundness - Bottom', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'orTop', label:'Out of Roundness - Top', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'straight', label:'Straightness', unit:'mm', tol:'≤10.0', check: v => v <= 10 },
    { key:'diagBot', label:'Bot Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'diagTop', label:'Top Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'weldMis', label:'Weld Misalignment', unit:'mm', tol:'≤2.0', check: v => v <= 2 },
  ],
  6: [
    { key:'shellLen', label:'Shell Length', unit:'mm', tol:'±3.0', check: v => Math.abs(v) <= 3 },
    { key:'orBot', label:'Out of Roundness - Bottom', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'orTop', label:'Out of Roundness - Top', unit:'mm', tol:'≤5.0', check: v => v <= 5 },
    { key:'straight', label:'Straightness', unit:'mm', tol:'≤10.0', check: v => v <= 10 },
    { key:'diagBot', label:'Bot Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'diagTop', label:'Top Flange Diagonal', unit:'mm', tol:'±2.0', check: v => Math.abs(v) <= 2 },
    { key:'weldMis', label:'Weld Misalignment', unit:'mm', tol:'≤2.0', check: v => v <= 2 },
  ]
}

export function en10029ClassC(t) {
  if (t < 1.5) return -0.15
  if (t < 2.5) return -0.18
  if (t < 3.0) return -0.20
  if (t < 4.0) return -0.22
  if (t < 5.0) return -0.24
  if (t < 6.0) return -0.26
  if (t < 8.0) return -0.28
  if (t < 10.0) return -0.30
  if (t < 15.0) return -0.40
  if (t < 25.0) return -0.50
  if (t < 40.0) return -0.60
  if (t < 80.0) return -0.70
  return -1.0
}

export const VENWIND_LENGTH_REF = [
  { label: 'BOTTOM',    length: 14240, tol: 20 },
  { label: 'SECTION-2', length: 18480, tol: 20 },
  { label: 'SECTION-3', length: 19600, tol: 20 },
  { label: 'SECTION-4', length: 24920, tol: 20 },
  { label: 'SECTION-5', length: 24640, tol: 20 },
  { label: 'Top',       length: 25000, tol: 20 },
]

export const VENWIND_FD_SECTIONS = {
  2: {
    label: 'SECTION-2',
    drawingLength: 18480,
    lengthTol: 20,
    shells: [
      { id: 'S2L1', name: 'Shell-1', dia: 4914 },
      { id: 'S2L2', name: 'Shell-2', dia: 4915 },
      { id: 'S2L3', name: 'Shell-3', dia: 4917 },
      { id: 'S2L4', name: 'Shell-4', dia: 4918 },
      { id: 'S2L5', name: 'Shell-5', dia: 4919 },
      { id: 'S2L6', name: 'Shell-6', dia: 4920 },
      { id: 'S2L7', name: 'Shell-7', dia: 4921 },
    ],
    requiredThickness: [36, 35, 33, 32, 31, 30, 29],
  },
  3: { label: 'SECTION-3', drawingLength: 19600, lengthTol: 20, shells: [], requiredThickness: [] },
  4: { label: 'SECTION-4', drawingLength: 24920, lengthTol: 20, shells: [], requiredThickness: [] },
  5: { label: 'SECTION-5', drawingLength: 24640, lengthTol: 20, shells: [], requiredThickness: [] },
}

export const OVALITY_ANGLES = ['0°', '30°', '60°', '90°', '120°', '150°']
export const WELD_ANGLES = ['0°', '90°', '180°', '270°']