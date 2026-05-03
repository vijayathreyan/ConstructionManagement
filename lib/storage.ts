import supabase from './supabaseClient'

export async function ensurePhotosBucket() {
  try {
    const anyStorage = (supabase.storage as any)
    if (typeof anyStorage?.createBucket === 'function') {
      await anyStorage.createBucket('photos', { public: true })
    }
  } catch (e) {
    // Ignore errors (bucket may already exist or not permitted in free tier)
  }
}

export function getPublicUrlForPath(path: string) {
  try {
    const { data } = (supabase.storage as any).from('photos').getPublicUrl(path)
    return data?.publicURL || ''
  } catch {
    return ''
  }
}

export async function getSignedUrlForPath(path: string, expiresIn: number = 60) {
  try {
    const { data, error } = await (supabase.storage as any).from('photos').createSignedUrl(path, expiresIn)
    if (error) throw error
    return data?.signedURL || ''
  } catch {
    return ''
  }
}
