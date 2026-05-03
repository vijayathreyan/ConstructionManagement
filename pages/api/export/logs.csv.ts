import { NextApiRequest, NextApiResponse } from 'next'
import { createObjectCsvStringifier } from 'csv-writer'

// Simple CSV export for logs; fetch logs from DayLog and their photos (basic)
import supabase from '../../lib/supabaseClient'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }
  const project_id = Number(req.query.project_id ?? '1')
  const { data: logs } = await supabase.from('DayLog').select('id, date, notes, vendor_id')
    .eq('project_id', project_id)
  const csvRows = logs || []
  const stringify = createObjectCsvStringifier({ header: [
    { id: 'id', title: 'ID' },
    { id: 'date', title: 'Date' },
    { id: 'notes', title: 'Notes' },
    { id: 'vendor_id', title: 'VendorID' }
  ]})
  const header = stringify.getHeaderString()
  const records = csvRows.map(r => ({ id: r.id, date: r.date, notes: r.notes, vendor_id: r.vendor_id }))
  const csv = header + stringify.stringifyRecords(records)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=logs.csv')
  res.status(200).send(csv)
}
