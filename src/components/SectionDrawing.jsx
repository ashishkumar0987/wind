import { useEffect, useRef } from 'react'

export default function SectionDrawing({ sec, accent = '#0066cc' }) {
  const cv = useRef(null)
  
  useEffect(() => {
    if (!cv.current || !sec) return
    
    const canvas = cv.current
    const ctx = canvas.getContext('2d')
    
    // Fixed size for safety
    const W = 700
    const H = 500
    canvas.width = W
    canvas.height = H
    
    // 1. White Background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)

    // 2. Simple Scale
    const cx = 300
    const topY = 80
    const botY = 420
    const sH = botY - topY
    
    // Bottom width (wider), Top width (narrower)
    const bW = 120
    const tW = 90

    // 3. Draw Shell (Trapezium)
    ctx.beginPath()
    ctx.moveTo(cx - tW, topY)
    ctx.lineTo(cx + tW, topY)
    ctx.lineTo(cx + bW, botY)
    ctx.lineTo(cx - bW, botY)
    ctx.closePath()
    
    ctx.fillStyle = '#eef2ff'
    ctx.fill()
    ctx.strokeStyle = accent
    ctx.lineWidth = 3
    ctx.stroke()

    // 4. Top Flange
    ctx.fillStyle = accent
    ctx.fillRect(cx - tW - 15, topY - 8, (tW * 2) + 30, 8)
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 1
    ctx.strokeRect(cx - tW - 15, topY - 8, (tW * 2) + 30, 8)

    // 5. Bottom Flange
    ctx.fillStyle = accent
    ctx.fillRect(cx - bW - 15, botY, (bW * 2) + 30, 8)
    ctx.strokeStyle = '#000'
    ctx.strokeRect(cx - bW - 15, botY, (bW * 2) + 30, 8)

    // 6. Red Center Line
    ctx.beginPath()
    ctx.setLineDash([5, 5])
    ctx.moveTo(cx, topY - 20)
    ctx.lineTo(cx, botY + 20)
    ctx.strokeStyle = 'red'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.setLineDash([])

    // 7. Platforms (Orange lines)
    ctx.beginPath()
    ctx.setLineDash([8, 4])
    ctx.moveTo(cx - 140, topY + sH * 0.33)
    ctx.lineTo(cx + 140, topY + sH * 0.33)
    ctx.strokeStyle = '#ff6600'
    ctx.lineWidth = 2
    ctx.stroke()
    
    ctx.beginPath()
    ctx.moveTo(cx - 140, topY + sH * 0.66)
    ctx.lineTo(cx + 140, topY + sH * 0.66)
    ctx.stroke()
    ctx.setLineDash([])

    // 8. Text Labels
    ctx.fillStyle = '#000'
    ctx.font = 'bold 16px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(`SECTION ${sec.num} DRAWING`, W / 2, 35)

    ctx.font = '12px Arial'
    ctx.fillStyle = '#333'
    ctx.fillText(`Len: ${sec.length.toLocaleString()} mm`, W / 2, 55)

    // Flange Labels
    ctx.textAlign = 'left'
    ctx.font = 'bold 12px Arial'
    ctx.fillText('TOP FLANGE', cx + tW + 20, topY)
    ctx.fillText('BOTTOM FLANGE', cx + bW + 20, botY + 8)

    // Platform Labels
    ctx.fillStyle = '#ff6600'
    ctx.font = '11px Arial'
    ctx.fillText('PLATFORM B-B', cx + 150, topY + sH * 0.33 - 5)
    ctx.fillText('PLATFORM C-C', cx + 150, topY + sH * 0.66 - 5)

    // 9. Dimension Lines (Right Side)
    ctx.strokeStyle = '#0055aa'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(cx + bW + 60, topY)
    ctx.lineTo(cx + bW + 60, botY)
    ctx.stroke()
    
    ctx.fillStyle = '#0055aa'
    ctx.font = 'bold 12px Arial'
    ctx.textAlign = 'left'
    ctx.fillText(`${sec.length.toLocaleString()} mm`, cx + bW + 70, topY + sH / 2)

    // 10. Cross Sections (Circles on right)
    const drawCircle = (x, y, r, label) => {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = '#f9f9f9'
      ctx.fill()
      ctx.strokeStyle = accent
      ctx.lineWidth = 2
      ctx.stroke()
      
      ctx.fillStyle = '#000'
      ctx.font = 'bold 10px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(label, x, y + r + 15)
    }

    drawCircle(620, 120, 40, 'SEC A-A')
    drawCircle(620, 380, 45, 'SEC D-D')

  }, [sec, accent])

  return (
    <div style={{ background: '#fff', padding: '10px', border: '2px solid #ccc', borderRadius: '8px' }}>
      <canvas 
        ref={cv} 
        style={{ width: '100%', height: 'auto', display: 'block', margin: '0 auto' }}
      />
    </div>
  )
}