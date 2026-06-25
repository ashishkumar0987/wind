import { useEffect, useRef } from 'react'

export default function TowerViz({ sections, color, h = 380, w = 170 }) {
  const cv = useRef(null)
  useEffect(() => {
    const c = cv.current; if (!c || !sections.length) return
    const x = c.getContext('2d'), d = devicePixelRatio || 1
    c.width = w * d; c.height = h * d; x.scale(d, d); x.clearRect(0, 0, w, h)
    const p = { t: 18, b: 25, l: 18, r: 18 }, dH = h - p.t - p.b, dW = w - p.l - p.r
    const mD = Math.max(...sections.map(s => s.botD), ...sections.map(s => s.topD)), tL = sections.reduce((a, s) => a + s.length, 0)
    
    // ✅ DRAWING BOTTOM SE TOP KI TARAF KAR RAHE HAIN
    let y = p.t + dH
    
    sections.forEach((s, i) => {
      const sH = (s.length / tL) * dH
      y -= sH // Y KO UPAR LE JAO
      
      const bW = (s.botD / mD) * dW // Wider (Bottom of section)
      const tW = (s.topD / mD) * dW  // Narrower (Top of section)
      const bX = p.l + (dW - bW) / 2
      const tX = p.l + (dW - tW) / 2
      
      const g = x.createLinearGradient(bX, y, bX + bW, y)
      g.addColorStop(0, `${color}18`); g.addColorStop(0.5, `${color}35`); g.addColorStop(1, `${color}18`)
      x.fillStyle = g; 
      
      // ✅ TRAPEZIUM: NICHE WIDER (bW), UPAR NARROWER (tW)
      x.beginPath(); 
      x.moveTo(tX, y);           // Top-Left (Narrow)
      x.lineTo(tX + tW, y);     // Top-Right (Narrow)
      x.lineTo(bX + bW, y + sH);// Bottom-Right (Wide)
      x.lineTo(bX, y + sH);     // Bottom-Left (Wide)
      x.closePath(); 
      x.fill()
      
      x.strokeStyle = `${color}50`; x.lineWidth = 1; x.stroke()
      
      // ✅ FLANGES: HAR SECTION KE BICH MEIN FLANGE BANEGA
      x.fillStyle = color
      x.fillRect(bX - 3, y + sH - 2, bW + 6, 4) // Bottom flange
      
      // SIRF SABSE UPER WALI SECTION (LAST) KA TOP FLANGE
      if (i === sections.length - 1) {
        x.fillRect(tX - 3, y - 2, tW + 6, 4)
      }
      
      // ✅ SECTION NUMBER
      x.fillStyle = '#dfe6ee'; x.font = 'bold 11px Rajdhani'; x.textAlign = 'center'; x.textBaseline = 'middle'
      x.fillText(`S${s.num}`, w / 2, y + sH / 2); 
    })
    
    // ✅ HEIGHT LABELS BHI NICHE SE UPAR SAHI AAYENGE
    x.fillStyle = '#5f7085'; x.font = '8px JetBrains Mono'; x.textAlign = 'right'
    let cH = 0; 
    sections.forEach(s => { 
      cH += s.length; 
      // Math subtract kar rahe hain taaki label niche se upar jaye
      x.fillText(`${(cH / 1000).toFixed(1)}m`, p.l - 3, p.t + dH - (cH / tL) * dH + 3) 
    })
  }, [sections, color, h, w])
  return <canvas ref={cv} style={{ width: w, height: h }} className="block" />
}