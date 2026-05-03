import { NextApiRequest, NextApiResponse } from 'next'

// Mock admin login for MVP (no external auth setup)
export default async function loginHandler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  const { email, password } = req.body || {}
  // Simple admin credential
  const adminEmail = 'admin@example.com'
  const adminPassword = 'admin123'
  if (email === adminEmail && password === adminPassword) {
    const payload = { sub: 'admin', email, name: 'Admin', isAdmin: true }
    const token = Buffer.from(JSON.stringify(payload)).toString('base64')
    // Return raw token; client will prefix with Bearer when sending
    return res.status(200).json({ user: { id: 'admin', email, isAdmin: true, name: 'Admin' }, session: { access_token: token, token_type: 'Bearer', expires_in: 3600 } })
  }
  // Non-admin login rejected for MVP
  return res.status(401).json({ error: 'Invalid credentials' })
}
