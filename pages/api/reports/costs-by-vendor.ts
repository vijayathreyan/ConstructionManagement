import { NextApiRequest, NextApiResponse } from 'next'
import supabase from '../../lib/supabaseClient'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }
  const project_id = Number(req.query.project_id ?? '1')
  // Simple aggregation: sum costs by vendor for the project
  const { data: costs, error } = await supabase
    .from('CostEntry')
    .select('vendor_id, amount')
    .eq('project_id', project_id)
  if (error) return res.status(500).json({ error: error.message })
  const map: Record<string, number> = {}
  if (costs) {
    for (const c of costs) {
      const id = String(c.vendor_id ?? 'unknown')
      map[id] = (map[id] || 0) + Number(c.amount ?? 0)
    }
  }
  res.status(200).json({ byVendor: map })
}
