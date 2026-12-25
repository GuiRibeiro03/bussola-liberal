import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'
import reporter from '../api/csp-report.js'

const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url)))
const types = {'.svg':'image/svg+xml','.woff2':'font/woff2','.css':'text/css','.js':'text/javascript','.html':'text/html'}
const routes = config.headers.map(h => ({...h, test: new RegExp('^'+h.source+'$')}))
const fallback = new RegExp('^' + config.rewrites[0].source + '$')

// Local verification of the deployed files and routing rules. No proxy or public listener.
export function preview() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1:' + req.socket.localPort)
      const path = url.pathname
      for (const {test, headers} of routes) {
        if (test.test(path)) for (const {key,value} of headers) res.setHeader(key,value)
      }
      if (path === '/api/csp-report') {
        const body = ['GET','HEAD'].includes(req.method) ? undefined : req
        const headers = {...req.headers, 'x-vercel-forwarded-for': req.socket.remoteAddress}
        const response = await reporter.fetch(new Request(url, {method:req.method, body, headers, duplex:'half'}))
        res.writeHead(response.status, Object.fromEntries(response.headers))
        return res.end()
      }
      if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end()
      const name = fallback.test(path) ? '/index.html' : path
      if (name !== '/index.html' && !/^\/assets\/[\w-]+\.(?:svg|js|css|woff2)$/.test(name)) {
        return res.writeHead(404,{'Cache-Control':'no-store'}).end()
      }
      const bytes = await readFile(new URL('../.site'+name, import.meta.url))
      res.writeHead(200, {'Content-Type':types[extname(name)]})
      res.end(bytes)
    } catch (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500, {'Cache-Control':'no-store'}).end()
    }
  })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 5174)
  preview().listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
}
