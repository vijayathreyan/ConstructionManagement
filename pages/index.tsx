import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import dynamic from 'next/dynamic'
import PhotoUploaderWithCompression from '../src/components/PhotoUploaderWithCompression'
 

type DayLog = {
  id: number
  date: string
  notes: string
  vendor_id?: number
}

  const TimelineCard: React.FC<{ item: DayLog }> = ({ item }) => {
    return (
    <div className="card" key={item.id}>
      <div><strong>Date:</strong> {item.date}</div>
      <div><strong>Notes:</strong> {item.notes}</div>
      {Array.isArray((item as any).photos) && (item as any).photos.length > 0 && (
        <div style={{ marginTop: 8 }}>
          {(item as any).photos.map((p: any, idx: number) => (
            <img key={idx} src={p.file_path || p.dataUrl} alt={p.caption || 'photo'} style={{ maxWidth: '100%', display: 'block', marginBottom: 8 }} />
          ))}
        </div>
      )}
    </div>
    )
  }

const IndexPage: React.FC = () => {
// Basic auth scaffolding (MVP)
  const [user, setUser] = useState<any>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  // simple header state
  const [logs, setLogs] = useState<DayLog[]>([])
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0,10))
  const [notes, setNotes] = useState<string>('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [pendingPhotos, setPendingPhotos] = useState<Array<{ dataUrl: string, name: string }>>([])
  const PROJECT_ID = 1

  // Load existing logs after user is set
  useEffect(() => {
    async function fetchLogs() {
      // fetch from API when available; for MVP, return empty list
      try {
        // If user is not logged in, skip fetching logs until login
        const tokenRaw = typeof window !== 'undefined' ? localStorage.getItem('sb_access_token') : null
        const tokenHeader = tokenRaw ? `Bearer ${tokenRaw}` : undefined
        if (!user) return
        const headers: any = {}
        if (tokenHeader) headers['Authorization'] = tokenHeader
        const res = await fetch(`/api/daylogs?project_id=${PROJECT_ID}`, { headers })
        if (res.ok) {
          const data = await res.json()
          setLogs(data.logs || [])
        }
      } catch(e) {
        // ignore for MVP
      }
    }
    fetchLogs()
  }, [user])

  // Auto-load current user from localStorage token when available
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('sb_access_token') : null
    if (!token) return
    ;(async () => {
      try {
        const res = await fetch('/api/auth/me', { headers: { 'Authorization': `Bearer ${token}` } })
        if (res.ok) {
          const data = await res.json()
          setUser(data.user || null)
        }
      } catch {
        // ignore
      }
    })()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Create a new daylog via API
    const payload: any = { date, notes, photos: pendingPhotos }
    // If a new photo is present (current UI holds a compressed photo as dataUrl), include it as pendingPhotos
    try {
      const tokenRaw = typeof window !== 'undefined' ? localStorage.getItem('sb_access_token') : null
      const authHeader = tokenRaw ? `Bearer ${tokenRaw}` : undefined
      const res = await fetch('/api/daylogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(authHeader ? { 'Authorization': authHeader } : {}) },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        const created = await res.json()
        // ensure new log plus potential photos are reflected
        setLogs((l) => [created.log, ...l])
        setNotes('')
        setPhoto(null)
        setPendingPhotos([])
      }
    } catch(err) {
      console.error(err)
    }
  }

  const onPhotoReady = (payload: { dataUrl: string, name: string }) => {
    // accumulate incoming photo payloads for the upcoming log submission
    setPendingPhotos((pp) => [...pp, payload])
  }

  const LoginPanel = () => (
    <section className="card" style={{ padding: 12, marginBottom: 12 }}>
      <h3>Login</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      </div>
      <button className="btn" onClick={async () => {
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
          })
          if (!res.ok) {
            const err = await res.json()
            alert(err.error || 'Login failed')
            return
          }
          const data = await res.json()
          const token = data?.session?.access_token
          if (token) {
            // token is base64-encoded payload; store raw token for header construction
            localStorage.setItem('sb_access_token', token)
          }
          setUser(data.user || null)
        } catch {
          alert('Login error')
        }
      }}>Login</button>
      {authError && <div style={{ color: 'red' }}>{authError}</div>}
    </section>
  )

  const PhotoUploader = dynamic(() => Promise.resolve(PhotoUploaderWithCompression as any), { ssr: false })

  return (
    <div>
      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: '#fff', padding: 12, borderBottom: '1px solid #eee' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <strong>Home Construction Manager</strong>
          <span style={{ fontSize: 12, color: '#6b7280' }}>MVP</span>
          <nav>
            <a href="/settings" style={{ marginLeft: 12 }}>Settings</a>
          </nav>
        </div>
      </header>
      <main className="container" style={{ paddingTop: 8 }}>
        <h1 style={{ marginTop: 8 }}>Home Construction Timeline (MVP)</h1>
        {!user && <LoginPanel />}
      <form onSubmit={handleSubmit} className="card" style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label>Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        </div>
        <div>
          <label>Notes</label>
          <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} style={{ width: '100%' }} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label>Photo</label>
          <PhotoUploader onFileReady={onPhotoReady} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <button className="btn" type="submit">Add Day Log</button>
        </div>
      </form>
      <div className="grid" style={{ marginTop: 16 }}>
        {logs.length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1' }}>No logs yet. Create your first day entry above.</div>
        ) : (
          logs.map((l) => <TimelineCard key={l.id} item={l} />)
        )}
      </div>
      </main>
    </div>
      <div style={{ marginTop: 16 }}>
        <a href="/budgets" className="btn">Open Budgets (beta)</a>
      </div>
    </div>
  )
}

export default IndexPage
