import { useState } from 'react'
import { useNav } from '../context/NavContext'
import { useAuth } from '../context/AuthContext'
import { TC, buildSections } from '../data/towerConfig'
import { useStore } from '../store/useStore'
import FlangeFlatness from '../components/FlangeFlatness'
import FinalDimensional from '../components/FinalDimensional'
import FileUpload from '../components/FileUpload'
import SectionStatus from '../components/SectionStatus'
import VenwindFinalReport from '../components/VenwindFinalReport'
import SectionDrawing from '../components/SectionDrawing'

const TOPICS = [
  { key: 'flatness', label: 'Flange Flatness', desc: 'Measurement & correction', color: '#e8a045' },
  { key: 'dimensional', label: 'Final Dimensional', desc: 'Measurement & images', color: '#4ade80' },
  { key: 'drawing', label: 'Section Drawing', desc: 'Upload PDF drawings', color: '#60a5fa' },
  { key: 'weldable', label: 'Weldable Check List', desc: 'Upload PDF check lists', color: '#a78bfa' },
  { key: 'status', label: 'Overall Status', desc: 'Complete overview', color: '#f472b6' },
]

export default function SectionPage() {
  const { navigate, params } = useNav()
  const { user } = useAuth()
  const { pid, si, topic } = params
  const c = TC[pid]
  const sec = buildSections(pid)[si]
  const accent = c.color

  const [savedTower, setSavedTower] = useStore(`tower_${pid}_${si}`, '')
  const [towerInput, setTowerInput] = useState(savedTower)
  const [towerConfirmed, setTowerConfirmed] = useState(!!savedTower)

  const confirmTower = () => {
    const val = towerInput.trim()
    if (!val) return
    setSavedTower(val)
    setTowerConfirmed(true)
  }

  const changeTower = () => {
    setTowerConfirmed(false)
    setTowerInput(savedTower)
  }

  const tKey = `t_${savedTower}`
  const [allNotes, setAllNotes] = useStore(`notes_${pid}_${si}`, {})
  const [allHistory, setAllHistory] = useStore(`history_${pid}_${si}`, {})

  const notes = allNotes[tKey] || []
  const history = allHistory[tKey] || []

  const setNotes = (val) => {
    setAllNotes(prev => ({ ...prev, [tKey]: typeof val === 'function' ? val(prev[tKey] || []) : val }))
  }
  const setHistory = (val) => {
    setAllHistory(prev => ({ ...prev, [tKey]: typeof val === 'function' ? val(prev[tKey] || []) : val }))
  }

  const topics = pid === 'venwind'
    ? [...TOPICS.slice(0, 2), { key: 'finalReport', label: 'Final Report', desc: 'OOR & Dimension report', color: '#f472b6' }, ...TOPICS.slice(2)]
    : TOPICS

  const addNote = () => setNotes(prev => [...prev, { id: Date.now(), text: '', date: '', done: false }])
  const removeNote = (id) => setNotes(prev => prev.filter(n => n.id !== id))
  const handleNoteChange = (id, field, value) => setNotes(prev => prev.map(n => n.id === id ? { ...n, [field]: value } : n))
  const toggleDone = (id) => setNotes(prev => prev.map(n => n.id === id ? { ...n, done: !n.done } : n))

  const handleSave = () => {
    const doneItems = notes.filter(n => n.done && n.text.trim())
    if (doneItems.length === 0) return
    const timestamp = new Date().toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    const engineerName = user?.displayName || user?.email?.split('@')[0] || 'Unknown'
    const engineerEmail = user?.email || ''
    const newEntries = doneItems.map((n, i) => ({ id: Date.now() + i, text: n.text, date: n.date, savedAt: timestamp, savedBy: engineerEmail, savedByName: engineerName }))
    setHistory(prev => [...(prev || []), ...newEntries])
    setNotes(prev => prev.filter(n => !n.done))
  }

  const deleteHistoryItem = (id) => setHistory(prev => prev.filter(h => h.id !== id))
  const doneCount = notes.filter(n => n.done).length
  const wipCount = notes.filter(n => n.text.trim() && !n.done).length

  // ✅ TOPIC SELECT PAGE
  if (!topic) {
    return (
      <div className="min-h-screen pt-18 pb-14 px-4 tgrid">
        <div className="max-w-4xl mx-auto">
          <button onClick={() => navigate('project', { pid })} className="flex items-center gap-1.5 text-muted hover:text-accent mb-4 transition-colors text-sm">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            Back to {c.name}
          </button>

          <div className="bg-surface border border-line rounded-lg p-4 mb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold">Section {sec.num}</h1>
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted mt-1">
                  <span>{c.name}</span><span className="fm">{c.code}</span>
                  <span>Len: <span className="fm text-text">{sec.length.toLocaleString()}mm</span></span>
                  <span>Bot Ø: <span className="fm text-text">{sec.botD.toLocaleString()}</span></span>
                  <span>Top Ø: <span className="fm text-text">{sec.topD.toLocaleString()}</span></span>
                  <span>Thk: <span className="fm text-text">{sec.thickness}mm</span></span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!towerConfirmed ? (
                  <>
                    <input type="text" value={towerInput} onChange={e => setTowerInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && confirmTower()} placeholder="Enter Tower No." className="inp px-3 py-1.5 rounded text-sm font-bold w-40" autoFocus />
                    <button onClick={confirmTower} className="px-3 py-1.5 rounded-lg bg-accent text-base font-bold text-sm hover:opacity-90 transition">SET</button>
                  </>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-accent/30 bg-accent/5">
                    <span className="text-[10px] text-muted font-bold uppercase">Tower</span>
                    <span className="text-sm font-bold text-accent">{savedTower}</span>
                    <button onClick={changeTower} className="text-muted hover:text-accent transition ml-1" title="Change Tower No.">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-2 mb-4">
            {topics.map(t => (
              <button key={t.key} onClick={() => navigate('section', { pid, si, topic: t.key })} className="p-3 rounded-lg border border-line hover:border-accent transition-all">
                <div className="text-center">
                  <div className="w-8 h-8 mx-auto mb-1 rounded flex items-center justify-center" style={{ background: t.color + '20', border: `1px solid ${t.color}40` }}>
                    <span className="text-xs font-bold" style={{ color: t.color }}>{t.key[0].toUpperCase()}</span>
                  </div>
                  <div className="text-xs font-medium">{t.label}</div>
                  <div className="text-[9px] text-muted mt-1">{t.desc}</div>
                </div>
              </button>
            ))}
          </div>

          {!towerConfirmed && (
            <div className="bg-surface border border-accent/25 rounded-lg p-6 mb-4 text-center">
              <p className="text-sm font-medium text-accent">Please enter Tower No. to add notes</p>
            </div>
          )}

          {towerConfirmed && (
            <div className="bg-surface border border-line rounded-lg p-4 mb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="font-bold text-sm">📋 Notes — Tower {savedTower}</h2>
                <div className="flex items-center gap-2">
                  {doneCount > 0 && <span className="px-2 py-0.5 rounded bg-success/12 text-success font-bold text-[10px]">{doneCount} DONE</span>}
                  {wipCount > 0 && <span className="px-2 py-0.5 rounded bg-accent/12 text-accent font-bold text-[10px]">{wipCount} WIP</span>}
                </div>
              </div>

              {notes.length > 0 && (
                <div className="space-y-1.5 mb-3">
                  {notes.map((note, i) => (
                    <div key={note.id} className="flex items-center gap-2 p-2 rounded-lg border border-line">
                      <button onClick={() => toggleDone(note.id)} className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border-2 ${note.done ? 'bg-success border-success text-base' : 'border-line'}`}>
                        {note.done && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>}
                      </button>
                      <input type="text" value={note.text} onChange={e => handleNoteChange(note.id, 'text', e.target.value)} placeholder="Write note..." className="flex-1 inp px-2 py-1.5 rounded text-xs min-w-0" />
                      <input type="date" value={note.date} onChange={e => handleNoteChange(note.id, 'date', e.target.value)} className="inp px-2 py-1 rounded text-[10px] w-32 shrink-0" />
                      <button onClick={() => removeNote(note.id)} className="text-muted hover:text-danger transition shrink-0">×</button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 mt-2">
                <button onClick={addNote} className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-accent/40 text-accent hover:bg-accent/10 font-bold text-xs transition-all">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"/></svg>
                  Add Note
                </button>
                <div className="flex-1" />
                {doneCount > 0 && <button onClick={handleSave} className="px-5 py-2 rounded-lg font-bold text-sm bg-accent text-base hover:opacity-90 transition-all">💾 SAVE ({doneCount})</button>}
              </div>
            </div>
          )}

          {towerConfirmed && history.length > 0 && (
            <div className="bg-surface border border-success/25 rounded-lg p-4">
              <h2 className="font-bold text-sm mb-3">✅ Completed — Tower {savedTower}</h2>
              <div className="space-y-1.5">
                {history.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 p-2.5 rounded-lg bg-base/30 border border-line/50">
                    <div className="w-5 h-5 rounded-full bg-success/15 flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-3 h-3 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium">{item.text}</p>
                      <div className="text-[9px] text-muted mt-1">💾 {item.savedAt} • 👤 {item.savedByName}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ✅ TOPIC CONTENT PAGE
  return (
    <div className="min-h-screen pt-18 pb-14 px-4 tgrid">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate('section', { pid, si })} className="flex items-center gap-1.5 text-muted hover:text-accent mb-4 transition-colors text-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Back to Section {sec.num}
        </button>
        
        <div className="bg-surface border border-line rounded-lg p-6">
          
          {topic === 'flatness' && <FlangeFlatness pid={pid} si={si} accent={accent} />}
          
          {topic === 'dimensional' && <FinalDimensional pid={pid} si={si} sec={sec} accent={accent} />}
          
          {topic === 'finalReport' && pid === 'venwind' && <VenwindFinalReport pid={pid} si={si} accent={accent} sec={sec} />}
          
          {topic === 'drawing' && (
            <div className="space-y-6">
              <SectionDrawing sec={sec} accent={accent} />
              <FileUpload pid={pid} si={si} topic="drawing" label="Upload Section Drawing PDFs" />
            </div>
          )}
          
          {topic === 'weldable' && <FileUpload pid={pid} si={si} topic="weldable" label="Upload Weldable Check List PDFs" />}
          
          {topic === 'status' && <SectionStatus pid={pid} si={si} sec={sec} accent={accent} />}
          
        </div>
      </div>
    </div>
  )
}