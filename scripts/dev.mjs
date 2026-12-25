import './indicators.mjs'
import { context } from 'esbuild'
const ctx = await context({ entryPoints: [], write: false })
const { port } = await ctx.serve({ servedir: 'app', host: '127.0.0.1', port: Number(process.env.PORT ?? 5173) })
console.log('Bússola Liberal em http://127.0.0.1:' + port + '/')
