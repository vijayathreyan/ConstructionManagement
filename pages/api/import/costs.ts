import { NextApiRequest, NextApiResponse } from 'next'
import * as XLSX from 'xlsx'
import supabase from '../../../lib/supabaseClient'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  try {
    const { workbookBase64 } = req.body
    if (!workbookBase64) return res.status(400).json({ error: 'workbookBase64 required' })
    const buffer = Buffer.from(workbookBase64, 'base64')
    const wb = XLSX.read(buffer, { type: 'buffer' })
    const sheetName = wb.SheetNames[0]
    const sheet = wb.Sheets[sheetName]
    const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' })
    // Expect columns: date, description, amount, vendor_id, category
    const costs = rows.map(r => ({ date: r['date'] || r['Date'], description: r['description'], amount: Number(r['amount'] || r['Amount'] || 0), vendor_id: r['vendor_id'] || r['Vendor'], category: r['category'] || r['Category'], project_id: 1 }))
    const { data, error } = await supabase.from('CostEntry').insert(costs).select()
    if (error) return res.status(500).json({ error: error.message })
    res.status(200).json({ inserted: data.length, costs: data })
  } catch (e: any) {
    res.status(500).json({ error: e?.message ?? 'Import failed' })
  }
}
