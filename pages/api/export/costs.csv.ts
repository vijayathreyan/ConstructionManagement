import { NextApiRequest, NextApiResponse } from 'next'
import { createObjectCsvStringifier } from 'csv-writer'
import supabase from '../../lib/supabaseClient'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }
  const project_id = Number(req.query.project_id ?? '1')
  const { data: costs } = await supabase.from('CostEntry').select('id, date, amount, description, category, vendor_id')
    .eq('project_id', project_id)
  const csvRows = costs || []
  const stringify = createObjectCsvStringifier({ header: [
    { id: 'id', title: 'ID' },
    { id: 'date', title: 'Date' },
    { id: 'amount', title: 'Amount' },
    { id: 'description', title: 'Description' },
    { id: 'category', title: 'Category' },
    { id: 'vendor_id', title: 'VendorID' }
  ]})
  const header = stringify.getHeaderString()
  const records = csvRows.map(r => ({ id: r.id, date: r.date, amount: r.amount, description: r.description, category: r.category, vendor_id: r.vendor_id }))
  const csv = header + stringify.stringifyRecords(records)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=costs.csv')
  res.status(200).send(csv)
}
