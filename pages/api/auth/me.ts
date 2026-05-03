import { NextApiRequest, NextApiResponse } from 'next'
import { getUserFromAuthHeader } from '../../lib/auth'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = getUserFromAuthHeader(req.headers.authorization)
  if (!user || !user.isAdmin) return res.status(401).json({ error: 'Unauthorized' })
  res.status(200).json({ user })
}
