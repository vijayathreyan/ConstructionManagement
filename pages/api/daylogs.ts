import { NextApiRequest, NextApiResponse } from 'next'
import supabase from '../../lib/supabaseClient'
import { getUserFromAuthHeader } from '../../lib/auth'
import { ensurePhotosBucket, getPublicUrlForPath } from '../../lib/storage'

// Minimal DayLog API: GET returns existing logs; POST creates a new log
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Admin-only access for MVP
  const user = getUserFromAuthHeader(req.headers.authorization)
  if (!user || !user.isAdmin) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  // Basic auth gate (no-op for MVP). If Authorization header is present, we can interpret a user.
  const user = getUserFromAuthHeader(req.headers.authorization)
  // You can attach user to request in a real app; for now, proceed
  if (req.method === 'GET') {
    // Return logs for a given project (default to project_id=1 if not provided)
    const project_id = (req.query.project_id as string) || '1'
    try {
      // Fetch logs for the project
      const { data: logsData, error: logsError } = await supabase
        .from('DayLog')
        .select('id, date, notes, vendor_id, created_by, status')
        .eq('project_id', Number(project_id))
        .order('date', { ascending: false })

      if (logsError) throw logsError

      const logs = logsData || []
      // Fetch photos for these logs
      const logIds = logs.map((l: any) => l.id)
      let photosMap: { [k: number]: any[] } = {}
      if (logIds.length > 0) {
        const { data: photosData, error: photosError } = await supabase
          .from('Photo')
          .select('*')
          .in('daylog_id', logIds)
        if (photosError) throw photosError
        photosMap = {}
        photosData.forEach((p: any) => {
          const daylogId = p.daylog_id
          if (!photosMap[daylogId]) photosMap[daylogId] = []
          photosMap[daylogId].push(p)
        })
      }

      const result = logs.map((l: any) => ({
        ...l,
        photos: photosMap[l.id] || []
      }))
      return res.status(200).json({ logs: result })
    } catch (err: any) {
      return res.status(500).json({ error: err.message })
    }
  }
  if (req.method === 'POST') {
    const { date, notes, photos } = req.body
    // Create DayLog entry
    const { data, error } = await supabase
      .from('DayLog')
      .insert([{ date, notes, project_id: 1 }]).select()
    if (error) {
      return res.status(500).json({ error: error.message })
    }
    const log = data && data.length ? data[0] : { id: -1, date, notes }
    // Persist photos if provided (as data URLs) with the new daylog
    if (Array.isArray(photos) && photos.length > 0) {
      const savedPhotos: any[] = []
      // Ensure bucket exists before uploading
      await ensurePhotosBucket()
      for (const p of photos) {
        try {
          if (!p?.dataUrl || typeof p.dataUrl !== 'string') continue
          // Parse data URL
          const match = p.dataUrl.match(/^data:(.*);base64,(.*)$/)
          if (!match) continue
          const mime = match[1]
          const base64 = match[2]
          const ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpeg' : mime.includes('png') ? 'png' : 'webp'
          const fileName = `${log.id}_${Date.now()}_${p.name || 'photo'}.${ext}`
          const buffer = Buffer.from(base64, 'base64')
          const storagePath = `daylogs/${log.id}/${fileName}`
          const { data: storageData, error: storageError } = await supabase
            .storage.from('photos')
            .upload(storagePath, buffer, { contentType: mime })
          if (storageError) throw storageError
          // Build public URL (or signed URL if private access is preferred)
          const publicUrl = getPublicUrlForPath(storagePath) || ''
          // Persist photo record
          const { data: photoData, error: photoError } = await supabase
            .from('Photo')
            .insert([{ daylog_id: log.id, file_path: publicUrl, caption: p.caption || '', tags: p.tags || '', uploaded_by: p.uploaded_by || '' }])
            .select('*')
          if (!photoError) savedPhotos.push(photoData?.[0] || {})
        } catch (err: any) {
          console.warn('Photo upload failed', err?.message)
        }
      }
      if (savedPhotos.length > 0) {
        ;(log as any).photos = savedPhotos
      }
    }
    return res.status(200).json({ log })
  }
  res.setHeader('Allow', 'GET,POST')
  res.status(405).end()
}
