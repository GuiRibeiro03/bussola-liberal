// Server-only. No sessions, analytics, raw payloads or client-supplied log text.
import { createHmac, randomBytes } from 'node:crypto'
import { isIP } from 'node:net'

const directives = new Set([
  'default-src','base-uri','form-action','frame-ancestors','object-src','script-src','script-src-elem',
  'script-src-attr','style-src','style-src-elem','style-src-attr','connect-src','img-src','font-src',
  'media-src','frame-src','manifest-src','worker-src','child-src','trusted-types','require-trusted-types-for',
])
const maxBytes = 16384
const reply = (status, headers) => new Response(null, {status, headers: {'cache-control':'no-store', ...headers}})

// Best effort within one warm Vercel instance. Use the edge WAF for a shared limit.
function limiter() {
  const counts = new Map()
  const key = randomBytes(32)
  let until = 0, requests = 0
  return headers => {
    const now = Date.now()
    if (now >= until) {
      counts.clear()
      requests = 0
      until = now + 60000
    }
    if (++requests > 600) return false
    const ip = headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || ''
    const id = isIP(ip) ? createHmac('sha256', key).update(ip).digest('hex') : 'unknown'
    const count = (counts.get(id) || 0) + 1
    counts.set(id, count)
    return count <= 30
  }
}

async function parse(request, legacy) {
  const chunks = []
  let size = 0
  for await (const chunk of request.body) {
    size += chunk.length
    if (size > maxBytes) return null
    chunks.push(chunk)
  }
  const input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  const batch = legacy ? [input?.['csp-report']] : input
  if (!Array.isArray(batch) || !batch.length || batch.length > 10) return false
  const tally = Object.create(null)
  for (const report of batch) {
    const type = legacy ? report?.['effective-directive'] ?? report?.['violated-directive'] :
      report?.type === 'csp-violation' && report.body?.effectiveDirective
    if (!directives.has(type)) return false
    tally[type] = (tally[type] || 0) + 1
  }
  return tally
}

export function createReporter(log = console.warn, alert = console.error) {
  const allow = limiter()
  let windowEnd = 0, violations = 0
  return async request => {
    const h = request.headers
    if (request.method !== 'POST') return reply(405, {Allow:'POST'})
    if (!allow(h)) return reply(429, {'Retry-After':'60'})
    if (['cross-site','same-site'].includes(h.get('sec-fetch-site'))) return reply(403)
    const origin = h.get('origin')
    if (origin && origin !== 'null' && origin !== new URL(request.url).origin) return reply(403)
    const type = h.get('content-type')?.split(';')[0].trim().toLowerCase()
    if (!['application/csp-report','application/reports+json'].includes(type) || h.has('content-encoding')) return reply(415)
    if (Number(h.get('content-length')) > maxBytes) return reply(413)
    let counts
    try {
      counts = await parse(request, type === 'application/csp-report')
    } catch { return reply(400) }
    if (counts === null) return reply(413)
    if (!counts) return reply(400)
    log(JSON.stringify({ event:'csp.violation', counts }))
    const now = Date.now()
    if (now >= windowEnd) {
      windowEnd = now + 60000
      violations = 0
    }
    if (++violations === 10) alert(JSON.stringify({ event:'csp.alert', requests:10, windowSeconds:60 }))
    return reply(204)
  }
}

export default { fetch: createReporter() }
