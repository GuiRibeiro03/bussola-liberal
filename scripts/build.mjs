import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// Uma cópia autónoma para abrir por file://, mesmo sem servidor ou Internet.
const bundle = async entry => (await build({
  entryPoints: [entry], bundle: true, minify: true, write: false,
  target: 'es2020', charset: 'utf8', loader: { '.woff2': 'dataurl', '.svg': 'dataurl' },
})).outputFiles[0].text
const [html, css, logo, license] = await Promise.all([
  readFile('app/index.html', 'utf8'), bundle('app/style.css'),
  readFile('app/assets/compass.svg', 'base64'), readFile('app/assets/DM-Sans-LICENSE.txt', 'utf8'),
])
const template = html
  .replace('assets/compass.svg', 'data:image/svg+xml;base64,' + logo)
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
  .replace('</html>', () => '<!-- DM Sans\n' + license + '\n-->\n</html>')
await mkdir('dist', { recursive: true })
for (const [entry, output] of [['app/start.js', 'index'], ['scripts/example.js', 'exemplo']]) {
  const js = await bundle(entry)
  const page = template.replace('<script type="module" src="start.js"></script>', () => '<script>' + js + '</script>')
  await writeFile('dist/' + output + '.html', page)
  console.log('dist/' + output + '.html · ' + Math.ceil(Buffer.byteLength(page) / 1024) + ' KiB')
}
