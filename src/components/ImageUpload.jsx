import { useState, useRef, useCallback } from 'react'
import { useStore } from '../store/useStore'

export default function ImageUpload({ pid, si, topic, label }) {
  const sKey = `img_${pid}_${si}_${topic}`
  const [files, setFiles] = useStore(sKey, [])
  const [drag, setDrag] = useState(false)
  const [view, setView] = useState(null)
  const [saving, setSaving] = useState(false)
  const ref = useRef(null)

  const handle = useCallback((fl) => {
    const images = Array.from(fl).filter(f => f.type.startsWith('image/'))
    images.forEach(file => {
      if (file.size > 4 * 1024 * 1024) {
        alert(`${file.name} is too large (max 4MB). Please compress the image.`)
        return
      }
      setSaving(true)
      const reader = new FileReader()
      reader.onload = (e) => {
        const newFile = {
          id: Date.now() + Math.random(),
          name: file.name,
          size: file.size,
          data: e.target.result,
          ts: new Date().toLocaleString('en-IN', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' })
        }
        setFiles(prev => [...(prev || []), newFile])
        setSaving(false)
      }
      reader.readAsDataURL(file)
    })
  }, [setFiles])

  const remove = (id) => {
    if (window.confirm('Are you sure you want to delete this image?')) {
      setFiles(prev => (prev || []).filter(f => f.id !== id))
    }
  }

  const fmt = b => b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`

  return (
    <div>
      {/* Drop Zone */}
      <div className={`drop-zone rounded-lg p-8 text-center cursor-pointer border-2 border-dashed transition-all ${drag ? 'border-accent bg-accent/5 dragover' : 'border-line hover:border-accent/50'}`}
        onClick={() => ref.current?.click()}
        onDragOver={e => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files) }}>
        <input ref={ref} type="file" accept="image/*" multiple className="hidden"
          onChange={e => { handle(e.target.files); e.target.value = '' }} />
        <svg className="w-10 h-10 mx-auto mb-2 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
        </svg>
        <p className="text-sm text-muted">Click or drag images here</p>
        <p className="text-[10px] text-muted mt-1">{label}</p>
        {saving && <p className="text-[10px] text-accent mt-1">Saving...</p>}
      </div>

      {/* Image Grid */}
      {files && files.length > 0 && (
        <div className="mt-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-muted font-bold">{files.length} image{files.length > 1 ? 's' : ''} uploaded</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {files.map(f => (
              <div key={f.id} className="relative group rounded-lg overflow-hidden border border-line bg-base">
                <img src={f.data} alt={f.name} className="w-full h-28 object-cover cursor-pointer" onClick={() => setView(f.data)} />
                <div className="absolute bottom-0 left-0 right-0 bg-base/80 px-1.5 py-0.5">
                  <p className="text-[8px] text-muted truncate">{f.name}</p>
                  <p className="text-[7px] text-muted">{fmt(f.size)} • {f.ts}</p>
                </div>
                <button onClick={() => remove(f.id)} 
                  className="absolute top-1 right-1 w-5 h-5 rounded bg-danger/80 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-danger"
                  title="Delete image">
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full View Modal */}
      {view && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setView(null)}>
          <div className="max-w-4xl max-h-full relative">
            <img src={view} alt="Full view" className="max-w-full max-h-[90vh] object-contain rounded" />
            <button onClick={() => setView(null)} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}