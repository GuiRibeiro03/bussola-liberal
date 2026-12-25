// Read-only, single-origin checks for this quiz. No logins, crawling or redirect following.
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { get as http } from 'node:http'
import { get as https } from 'node:https'
import { once } from 'node:events'
import { pathToFileURL } from 'node:url'

const policy = {
  'default-src':"'none'", 'script-src':"'self'", 'script-src-attr':"'none'",
  'style-src':"'self'", 'style-src-attr':"'none'", 'base-uri':"'none'", 'object-src':"'none'",
  'connect-src':"'none'", 'img-src':"'self'", 'font-src':"'self'", 'frame-src':"'none'",
  'frame-ancestors':"'none'", 'form-action':"'none'", 'worker-src':"'none'", 'manifest-src':"'none'",
  'upgrade-insecure-requests':'', 'report-uri':'/api/csp-report', 'report-to':'csp'
}
const required = {
  'x-content-type-options':'nosniff', 'x-frame-options':'DENY', 'referrer-policy':'no-referrer',
  'cross-origin-resource-policy':'same-origin', 'cross-origin-opener-policy':'same-origin',
  'cross-origin-embedder-policy':'require-corp', 'x-dns-prefetch-control':'off',
  'reporting-endpoints':'csp="/api/csp-report"'
}
const features = 'accelerometer autoplay camera display-capture encrypted-media fullscreen geolocation gyroscope magnetometer microphone midi payment picture-in-picture publickey-credentials-get screen-wake-lock serial usb xr-spatial-tracking'.split(' ')
const fingerprint = /^\/assets\/[\w-]+-[A-Z0-9]{8}\.(?:js|css|svg|woff2)$/
const digest = bytes => 'sha384-' + createHash('sha384').update(bytes).digest('base64')

export function auditHeaders(h, check) {
  for (const [k,v] of Object.entries(required)) check(h[k] === v,k,'Set '+k+' to '+v)
  const directives = (h['content-security-policy'] || '').split(';').map(d=>d.trim()).filter(Boolean)
  const pairs = directives.map(d=>d.split(/\s+/)).map(([key,...args])=>[key,args.join(' ')])
  const actual = Object.fromEntries(pairs)
  check(pairs.length === Object.keys(policy).length && pairs.every(([k])=>Object.hasOwn(policy,k)),
    'CSP scope','Remove duplicate or unexpected directives and avoid alternate script/style sources')
  for (const [key,v] of Object.entries(policy)) check(actual[key] === v,'CSP '+key,'Require '+key+' '+v)
  const permissions = (h['permissions-policy'] || '').split(',').map(p=>p.trim())
  check(features.every(f=>permissions.includes(f+'=()')) && permissions.length === features.length,
    'Permissions-Policy','Deny unnecessary browser features')
  const hsts = h['strict-transport-security'] || ''
  const age = hsts.match(/(?:^|;)\s*max-age=(\d+)\s*(?:;|$)/i)
  check(age && Number(age[1]) >= 15768000 && (hsts.match(/max-age=/gi)||[]).length===1 && !hsts.includes(','),
    'HSTS','Set one max-age of at least 15768000 over HTTPS')
  check(!h['access-control-allow-origin'] && !h['access-control-allow-credentials'],'CORS','Remove cross-origin access grants')
  const cookies = [h['set-cookie'] || []].flat()
  check(!cookies.length,'Anonymous response','Investigate unexpected cookies and remove unneeded state')
  for (const cookie of cookies) {
    const flags = cookie.split(';').slice(1).map(s=>s.trim().toLowerCase())
    check(flags.includes('secure') && flags.includes('httponly') && flags.some(x=>/^samesite=(lax|strict)$/.test(x)) &&
      !flags.some(x=>/^(domain|expires|max-age)=/.test(x)) && flags.includes('path=/') && cookie.startsWith('__Host-'),
    'Cookie attributes','Require session-only __Host-, Secure, HttpOnly, SameSite=Lax or Strict and Path=/')
  }
}

// The build has a deliberately narrow HTML contract. Failed matches never authorize fetching arbitrary URLs.
export async function auditPage(html, load, check) {
  const clean = html.replace(/<!--[\s\S]*?-->/g,'')
  const tags = clean.match(/<(?:script|link)\b[^>]*>/gi) || []
  const attr = (t,k) => t.match(new RegExp('\\s'+k+'="([^"]*)"','i'))?.[1]
  const assets = new Set()
  const secretPattern = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:ghp_|github_pat_|sk_live_|sk-proj-)[a-zA-Z0-9_-]{20,}|\bAKIA[0-9A-Z]{16}\b|\b(?:api[_-]?key|client[_-]?secret|access[_-]?token)["']?\s*[:=]\s*["'][^"']{12,}/i
  check(!secretPattern.test(html),'HTML secrets','Remove credentials and rotate any exposed key')
  check(!/<(?:base|iframe|object|embed|style)\b|\s(?:on\w+|style)\s*=|<script\b[^>]*>\s*[^<\s]/i.test(clean),
    'Active HTML','Remove inline code, event attributes, embeds and base changes')
  check(tags.filter(t=>/^<script\b/i.test(t)).length===1 && tags.filter(t=>attr(t,'rel')==='stylesheet').length===1,
    'Entry points','Use one deferred script and one stylesheet')
  for (const tag of tags) {
    const js = /^<script\b/i.test(tag)
    const rel = attr(tag,'rel')
    const name = attr(tag,js?'src':'href')
    const ok = fingerprint.test(name) && (js ? name.endsWith('.js') && /\sdefer\b/.test(tag) :
      (rel==='stylesheet' && name.endsWith('.css')) || (rel==='icon' && name.endsWith('.svg')))
    check(ok, 'Local asset','Only use versioned assets from /assets/')
    if (!ok) continue
    const bytes = await load(name)
    check(!secretPattern.test(bytes.toString()),'Asset secrets','Remove credentials and rotate any exposed key')
    assets.add(name)
    if (!js && rel==='icon') continue
    check(attr(tag,'integrity')===digest(bytes) && attr(tag,'crossorigin')==='anonymous',
      js?'Script SRI':'Style SRI','Rebuild and serve the exact SHA-384 pinned bytes')
    const text=bytes.toString()
    if (js) {
      check(!/\beval\s*\(|new Function\s*\(|\b(?:localStorage|sessionStorage|document\.cookie|sendBeacon|XMLHttpRequest)\b|\bfetch\s*\(|\sstyle\s*=|Exemplo com respostas simuladas/.test(text),
        'Client bundle','Remove execution sinks, inline styles, data transmission, storage and demo code')
    } else {
      check(!/@import\b/i.test(text), 'CSS imports','Bundle styles locally')
      for (const [,url] of text.matchAll(/url\(\s*["']?([^"')\s]*)/gi)) {
        const safe = fingerprint.test(url) && /\.(svg|woff2)$/.test(url)
        check(safe, 'CSS resource','Use a hashed local image or font')
        if (safe && !assets.has(url)) { await load(url); assets.add(url) }
      }
    }
  }
  return assets
}

function request(url) {
  return new Promise((resolve,reject)=>{
    const secure = url.protocol === 'https:'
    const req = (secure ? https : http)(url, { minVersion:'TLSv1.2', agent:false, signal:AbortSignal.timeout(12000),
      headers:{'Accept-Encoding':'identity'} }, response=>{
      const {headers, statusCode:status, socket} = response
      const tls = secure && { protocol:socket.getProtocol(), cipher:socket.getCipher()?.name,
        validUntil:socket.getPeerCertificate().valid_to, trusted:socket.authorized }
      const chunks = []
      let size = 0
      response.on('data', chunk=>{
        size += chunk.length
        if (size > 2_000_000) return response.destroy(new Error('Oversized response'))
        chunks.push(chunk)
      })
      response.on('end',()=>resolve({headers,status,tls,bytes:Buffer.concat(chunks)}))
      response.on('error',reject)
    })
    req.on('error', reject)
  })
}

export async function audit(target) {
  const mode = target==='--files'?'files':target==='--local'?'local':'live'
  const report={mode, date:new Date().toISOString(), passed:[], findings:[], skipped:[]}
  const check=(ok,name,fix)=>ok?report.passed.push(name):report.findings.push({name,fix})
  let server
  try {
    let html, headers, load, origin
    if (mode==='files') {
      const cfg=JSON.parse(await readFile('vercel.json'))
      headers=Object.fromEntries(cfg.headers.filter(route=>new RegExp('^'+route.source+'$').test('/'))
        .flatMap(rule=>rule.headers.map(h=>[h.key.toLowerCase(), h.value])))
      check(cfg.outputDirectory==='.site' && cfg.buildCommand==='npm run build:vercel','Publish boundary','Serve only .site')
      html=await readFile('.site/index.html','utf8')
      load=path=>readFile('.site'+path)
    } else {
      if (mode==='local') {
        const {preview} = await import('./preview.mjs')
        server=preview().listen(0,'127.0.0.1')
        await once(server,'listening')
        origin='http://127.0.0.1:'+server.address().port
      } else {
        const url=new URL(target)
        if (url.protocol!=='https:' || url.username || url.password || url.search || url.hash || url.pathname!=='/' || url.port) {
          throw Error('Expected a bare HTTPS origin')
        }
        origin=url.origin
        report.origin=origin
        const plain=await request(new URL('http://'+url.host+'/'))
        check([301,302,307,308].includes(plain.status) && plain.headers.location===url.href && !plain.headers['set-cookie'],
          'HTTP redirect','Use a direct HTTPS redirect to the same host without setting cookies')
      }
      const page = await request(new URL(origin))
      headers=page.headers
      html=page.bytes.toString()
      check(page.status===200 && /^text\/html\b/i.test(headers['content-type']||''), 'HTML response','Check the canonical deployment URL')
      if (mode==='live') {
        report.tls=page.tls
        check(page.tls.trusted && ['TLSv1.2','TLSv1.3'].includes(page.tls.protocol),'TLS','Verify TLS and certificate chain')
        check(/^(TLS_|ECDHE-).*(GCM|CHACHA20)/.test(page.tls.cipher),'TLS cipher','Check the negotiated cipher at the CDN')
        check(Date.parse(page.tls.validUntil)>Date.now()+14*86400000,'Certificate expiry','Review certificate renewal before expiry')
      }
      load=async path=>{
        const r=await request(new URL(path,origin))
        const type = {js:/javascript/i,css:/^text\/css/i,svg:/^image\/svg\+xml/i,woff2:/^font\/woff2/i}[path.split('.').pop()]
        check(r.status===200 && r.bytes.length>0 && type.test(r.headers['content-type']||''),'Asset response','Check status and MIME for '+path)
        const cache=r.headers['cache-control']||''
        check(/\bimmutable\b/.test(cache) && /\bmax-age=31536000\b/.test(cache),'Asset caching','Check immutable caching on '+path)
        auditHeaders(r.headers, check)
        return r.bytes
      }
      const api=await request(new URL('/api/csp-report',origin))
      check(api.status===405 && api.headers.allow==='POST' && /no-store/.test(api.headers['cache-control']),
        'Reporting endpoint','Only allow POST and never cache reports')
      auditHeaders(api.headers,check)
    }
    if (mode!=='live') report.skipped.push('Production HTTP redirect, TLS, certificate and actual edge headers')
    check(/\bmax-age=0\b/.test(headers['cache-control']||'') && /must-revalidate/.test(headers['cache-control']),
      'HTML caching','Revalidate the HTML entry on every visit')
    auditHeaders(headers,check)
    const assets=await auditPage(html,load,check)
    if (mode==='files') {
      const published=await readdir('.site',{recursive:true})
      check(published.length===assets.size+2 && published.every(n=>n==='index.html'||n==='assets'||assets.has('/'+n)),
        'Published files','Exclude extra files, offline examples, source maps and secrets')
    }
  } catch (error) {
    check(false,'Incomplete verification','Check build output, URL, network and TLS. '+(error.code || error.name))
  } finally { server?.close() }
  report.checks=report.passed.length+report.findings.length
  report.passed=[...new Set(report.passed)]
  return report
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length!==3) {
    console.error('Usage: node scripts/verify.mjs --files | --local | https://your-own-domain')
    process.exitCode=2
  } else {
    const report=await audit(process.argv[2])
    await mkdir('reports',{recursive:true})
    const path='reports/security-'+report.mode+'.json'
    await writeFile(path, JSON.stringify(report,null,2)+'\n')
    console.log(path, report.checks, 'checks,',report.findings.length,'findings')
    for (const item of report.findings) console.error(item.name, item.fix)
    if (report.findings.length) process.exitCode=1
  }
}
