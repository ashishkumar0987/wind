import { useState, useRef, useCallback } from 'react'
import { useStore } from '../store/useStore'

export default function FileUpload({ pid, si, topic, label }) {
  const sKey = `pdf_${pid}_${si}_${topic}`
  const [files, setFiles] = useStore(sKey, [])
  const [drag, setDrag] = useState(false)
  const [saving, setSaving] = useState(false)
  const ref = useRef(null)

  const handle = useCallback((fl) => {
    const pdfs = Array.from(fl).filter(f => f.type === 'application/pdf')
    pdfs.forEach(file => {
      if (file.size > 10 * 1024 * 1024) {
        alert(`${file.name} is too large (max 10MB).`)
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
    if (window.confirm('Are you sure you want to delete this file?')) {
      setFiles(prev => (prev || []).filter(f => f.id !== id))
    }
  }

  const openPdf = (f) => {
    const win = window.open()
    if (win) {
      win.document.write(`<iframe src="${f.data}" style="width:100%;height:100%;border:none;"></iframe>`)
      win.document.title = f.name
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
        <input ref={ref} type="file" accept=".pdf" multiple className="hidden"
          onChange={e => { handle(e.target.files); e.target.value = '' }} />
        <svg className="w-10 h-10 mx-auto mb-2 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
        </svg>
        <p className="text-sm text-muted">Click or drag PDF files here</p>
        <p className="text-[10px] text-muted mt-1">{label}</p>
        {saving && <p className="text-[10px] text-accent mt-1">Saving...</p>}
      </div>

      {/* File List */}
      {files && files.length > 0 && (
        <div className="mt-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-muted font-bold">{files.length} file{files.length > 1 ? 's' : ''} uploaded</span>
          </div>
          <div className="space-y-2">
            {files.map(f => (
              <div key={f.id} className="bg-base border border-line rounded-lg p-3 flex items-center gap-3 group">
                <div className="w-9 h-9 rounded bg-danger/10 flex items-center justify-center shrink-0 cursor-pointer hover:bg-danger/20 transition" onClick={() => openPdf(f)}>
                  <span className="text-[10px] font-bold text-danger fm">PDF</span>
                </div>
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => openPdf(f)}>
                  <p className="text-sm font-medium truncate">{f.name}</p>
                  <p className="text-[10px] text-muted">{fmt(f.size)} • {f.ts}</p>
                </div>
                <button onClick={() => remove(f.id)}
                  className="w-6 h-6 rounded bg-danger/80 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-danger shrink-0"
                  title="Delete file">
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}