import './indicators.mjs'
import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile, unlink } from 'node:fs/promises'
import { basename, extname, relative } from 'node:path'
import { quizzes, sources, personalNotes } from '../app/content.js'

// Only reviewed static copy is interpolated as markup. URL hashes only select a quiz.
export function checkContent(value) {
  if (typeof value === 'string') {
    if (/[<>]/.test(value)) throw new Error('HTML in editorial content')
    if (/^[a-z][a-z+.-]*:\/\//i.test(value) && !value.startsWith('https://')) throw new Error('Non-HTTPS link')
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach(checkContent)
  }
}
checkContent({ quizzes, sources, personalNotes })
for (const source of Object.values(sources)) {
  if (source.includes('://')) {
    const url = new URL(source)
    if (url.protocol !== 'https:' || url.username || url.password || /["'\s]/.test(source)) throw Error('Invalid source URL')
  }
}

const outdir = '.site'
const result = await build({
  entryPoints: ['app/start.js','app/style.css'], bundle: true, minify: true,
  write: false, publicPath: '/', outdir, entryNames: 'assets/[name]-[hash]', assetNames: 'assets/[name]-[hash]',
  loader: { '.woff2': 'file', '.svg': 'file' }, target: 'es2020', charset: 'utf8',
})
const files = new Map(result.outputFiles.map(f => [relative(outdir, f.path), f.contents]))
const logoName = [...files.keys()].find(p => p.startsWith('assets/compass-'))
if (!logoName) throw Error('Missing local logo')
const sri = bytes => 'sha384-' + createHash('sha384').update(bytes).digest('base64')
const tag = ext => {
  const name = [...files.keys()].find(p => extname(p) === ext)
  return `"/${name}" integrity="${sri(files.get(name))}" crossorigin="anonymous"`
}
const template = await readFile('app/index.html','utf8')
const page = template
  .replace('assets/compass.svg', '/' + logoName)
  .replace('href="style.css"', 'href=' + tag('.css'))
  .replace('type="module" src="start.js"', 'defer src=' + tag('.js'))
  .replace('<noscript>Ativa o JavaScript para responder aos questionários.</noscript>',
    '<p class="wrap">A abrir o quiz… Se a página não carregar, ativa o JavaScript e atualiza a página.</p>')
  .replace('</html>', '<!-- DM Sans\n' + await readFile('app/assets/DM-Sans-LICENSE.txt','utf8') + '\n-->\n</html>')
await mkdir(outdir+'/assets', {recursive:true})
for (const old of await readdir(outdir+'/assets')) {
  if (files.has('assets/'+old)) continue
  if (!/^[\w-]+-[A-Za-z0-9]{8,16}\.(?:js|css|svg|woff2)$/.test(old)) throw Error('Unexpected public asset')
  await unlink(outdir+'/assets/'+old)
}
for (const [name, bytes] of files) {
  if (name !== 'assets/' + basename(name)) throw Error('Invalid output path')
  await writeFile(outdir+'/'+name, bytes)
}
await writeFile(outdir + '/index.html', page)
console.log('Production bundle · index.html +', files.size, 'local assets')
