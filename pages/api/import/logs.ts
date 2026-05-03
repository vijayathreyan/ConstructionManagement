import { NextApiRequest, NextApiResponse } from 'next'
import * as XLSX from 'xlsx'
import supabase from '../../../lib/supabaseClient'

// Import logs from a base64-encoded Excel workbook payload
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
    // Assume first sheet contains logs with columns: date, notes, vendor_id(optional)
    const sheetName = wb.SheetNames[0]
    const sheet = wb.Sheets[sheetName]
    const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' })
    const logs = rows.map(r => ({ date: r['date'] || r['Date'], notes: r['notes'] || r['Notes'], project_id: 1 }))
    const { data, error } = await supabase.from('DayLog').insert(logs).select()
    if (error) return res.status(500).json({ error: error.message })
    res.status(200).json({ inserted: data.length, logs: data })
  } catch (e: any) {
    res.status(500).json({ error: e?.message ?? 'Import failed' })
  }
}
