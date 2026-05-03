// Lightweight auth helper scaffold (MVC-oriented). In MVP, rely on Supabase Auth in the UI;
// This helper can extract a user from an Authorization header if present. It is optional and non-blocking.
export function getUserFromAuthHeader(header?: string) {
  if (!header) return null
  // Basic token parsing (no verification) for MVP. Assumes a Bearer <jwt> where payload is base64url-encoded
  const parts = header.split(' ')
  if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
    try {
      const token = parts[1]
      const segments = token.split('.')
      let payloadJson: string
      if (segments.length >= 2) {
        let payloadB64 = segments[1]
        payloadB64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/')
        while (payloadB64.length % 4) payloadB64 += '='
        payloadJson = Buffer.from(payloadB64, 'base64').toString('utf8')
      } else {
        // treat entire token as base64 payload
        let payloadB64 = token
        payloadB64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/')
        while (payloadB64.length % 4) payloadB64 += '='
        payloadJson = Buffer.from(payloadB64, 'base64').toString('utf8')
      }
      const payload = JSON.parse(payloadJson)
      return { id: payload.sub || payload.user_id, name: payload.name, email: payload.email, isAdmin: !!payload.isAdmin }
    } catch {
      return null
    }
  }
  return null
}
