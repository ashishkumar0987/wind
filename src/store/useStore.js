import { useState, useEffect, useCallback } from 'react'

export function useStore(key, init) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init }
    catch { return init }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)) } catch {} }, [key, val])
  return [val, setVal]
}

export function useFileStore(pid, si, topic) {
  const key = `files_${pid}_${si}_${topic}`
  const [meta, setMeta] = useStore(key, [])
  const [blobs, setBlobs] = useState({})

  const add = useCallback((file) => {
    const id = Date.now() + Math.random()
    const m = { id, name: file.name, size: file.size, type: file.type, ts: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }
    setMeta(prev => [...prev, m])
    setBlobs(prev => ({ ...prev, [id]: URL.createObjectURL(file) }))
  }, [setMeta])

  const remove = useCallback((id) => {
    setMeta(prev => prev.filter(f => f.id !== id))
    setBlobs(prev => { if (prev[id]) URL.revokeObjectURL(prev[id]); const n = { ...prev }; delete n[id]; return n })
  }, [setMeta])

  return { files: meta, blobs, add, remove }
}