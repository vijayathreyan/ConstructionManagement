import React, { useEffect, useState } from 'react'

// Simple local-password management for MVP admin password
const getStoredPassword = (): string => {
  const v = localStorage.getItem('admin_password')
  return v || 'admin123'
}

const setStoredPassword = (p: string) => {
  localStorage.setItem('admin_password', p)
}

const SettingsPage: React.FC = () => {
  const [current, setCurrent] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [status, setStatus] = useState<string | null>(null)

  useEffect(() => {
    // ensure a password exists by default
    if (!localStorage.getItem('admin_password')) {
      localStorage.setItem('admin_password', 'admin123')
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (current !== getStoredPassword()) {
      setStatus('Current password is incorrect')
      return
    }
    if (newPass !== confirm) {
      setStatus('New password and confirmation do not match')
      return
    }
    setStoredPassword(newPass)
    setStatus('Password updated successfully')
    setCurrent('')
    setNewPass('')
    setConfirm('')
  }

  return (
    <div className="container" style={{ padding: 16 }}>
      <h1>Settings</h1>
      <form onSubmit={handleSubmit} className="card" style={{ maxWidth: 600 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label>Current Password</label>
            <input type="password" value={current} onChange={e => setCurrent(e.target.value)} style={{ width: '100%' }} />
          </div>
          <div>
            <label>New Password</label>
            <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} style={{ width: '100%' }} />
          </div>
        </div>
        <div style={{ marginTop: 8 }}>
          <label>Confirm New Password</label>
          <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} style={{ width: '100%' }} />
        </div>
        <div style={{ marginTop: 12 }}>
          <button className="btn" type="submit">Change Password</button>
        </div>
        {status && <div style={{ marginTop: 8 }}>{status}</div>}
      </form>
    </div>
  )
}

export default SettingsPage
