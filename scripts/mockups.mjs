import './indicators.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { icon } from '../app/icons.js'
import { home, resultsPage } from '../app/views.js'
import { questionPage } from '../app/question.js'
import { quizzes } from '../app/content.js'
import { exampleAnswers } from './example-answers.js'

// Os mesmos componentes do quiz, com respostas simuladas e sem dados da sessão.
const template = await readFile('app/index.html', 'utf8')
const top = template.match(/<header>[\s\S]+?<\/header>/)[0]
const bottom = template.match(/<footer[\s\S]+?<\/footer>/)[0]
const sessions = new Map(Object.entries(exampleAnswers).map(([id, answers]) => [id, { completed: true, answers }]))
const desktop = 1280, mobile = 390

function screen(key, width, dark, content) {
  const header = top.replace(/data-icon="(\w+)">/g, (_, name) => '>' + icon(dark && name === 'moon' ? 'sun' : name))
  const frame = header + '<main>' + content + '</main>' + bottom
  return `<div class="artboard" style="width:${width}px">
    <div class="screen${dark ? ' dark' : ''}" id="${key}" inert>
      ${frame.replace('id="theme"', 'class="theme"').replace('id="statement"', 'class="statement"')
        .replace('id="question"', '').replace('aria-labelledby="statement"', '')}
    </div>
  </div>`
}
const pages = [
  ['Início', () => home(new Map())],
  ['Pergunta', quiz => {
    const automatic = quiz.id === 'ce'
    const shown = quiz.questions.slice(0, automatic ? 3 : 4)
    const answers = Object.fromEntries(shown.map(q => [q.id, exampleAnswers[quiz.id][q.id]]))
    return questionPage(quiz, { index: 3, answers }, automatic)
  }],
  ['Afinidade', quiz => resultsPage(quiz, sessions)],
]
const rows = pages.map(([title, page], i) => `<section class="study" id="vista-${i}">
  <div class="caption"><strong>0${i + 1}  /  ${title}</strong><span>Computador  ·  1280</span></div>
  <div class="caption">Telemóvel  ·  390</div>
  <div class="caption">Modo escuro  ·  390</div>
  ${screen('desktop-'+i, desktop, false, page(quizzes.ce))}
  ${screen('mobile-'+i, mobile, false, page(quizzes.ce))}
  ${screen('dark-'+i, mobile, true, page(quizzes.cn))}
</section>`).join('')

const css = (await readFile('app/style.css','utf8'))
  .replaceAll(':root', '.screen').replace(/\bbody\b/g, '.screen').replaceAll('#theme','.theme')
  .replaceAll('#statement','.statement').replaceAll('@media (max-width:', '@container (max-width:')
  .replace(/(\d)vw/g,'$1cqw').replace(/([\d.]+)s?vh/g, (_, v) => Number(v)*8.44+'px')
const bundled = await build({ stdin: { contents: css, resolveDir: process.cwd()+'/app', loader: 'css' },
  bundle: true, minify: true, write: false, loader: { '.woff2':'dataurl', '.svg':'dataurl' } })
const license = await readFile('app/assets/DM-Sans-LICENSE.txt','utf8')
const markup = `<!doctype html><html lang="pt-PT"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bússola Liberal · Estudos de interface</title>
<style>${bundled.outputFiles[0].text}
body{margin:0;background:#e6e9ef;color:#122143;font:16px/1.45 'DM Sans',system-ui,sans-serif}
.board{width:2320px;padding:68px 72px 94px;display:grid;gap:72px}
.board-title,.caption{display:flex;align-items:baseline;justify-content:space-between}
.board-title{font-size:21px;color:#425271;border-bottom:1px solid #acb7ca;padding-bottom:30px}
.board-title b{font-size:46px;color:#122143;letter-spacing:-.05em}
.study{display:grid;grid-template-columns:1280px 390px 390px;align-items:start;gap:18px 58px}
.caption{font-size:19px;color:#425271;min-height:44px;align-items:center}
.caption strong{font-size:29px;letter-spacing:-.04em;color:#122143}
.artboard{container-type:inline-size}
.screen{min-height:844px;overflow:hidden}
.screen *{animation:none!important}
.viewer{position:sticky;top:0;background:#122143;padding:12px 4%;display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap;z-index:5}
.viewer button,.viewer a{color:white;font-size:15px;min-height:36px}
.viewer a{margin-left:auto}
.viewer button:hover{color:#afd9ff}
</style></head>
<body><div class="board"><div class="board-title"><b>Bússola Liberal</b><span>XI Convenção Nacional da IL   /   Respostas simuladas</span></div>${rows}</div>
<!-- DM Sans\n${license}\n--></body></html>`

const viewer = `<div class="viewer"><button data-size="2320">Conjunto</button><button data-size="1424">Computador</button><button data-size="448">Telemóvel</button><button data-size="447">Modo escuro</button><a href="index.html">Abrir quiz</a></div>
<script>
const board=document.querySelector('.board')
let width=window.innerWidth<650?448:2320
function fit(){
  board.style.width=width+'px'
  board.style.zoom=Math.min(1,document.documentElement.clientWidth/width)
  board.style.margin='0 auto'
  board.style.paddingInline=width<500?'29px':'72px'
  board.querySelector('.board-title span').hidden=width<500
  document.querySelectorAll('.study').forEach(row=>{
    row.style.gridTemplateColumns=width===2320?'1280px 390px 390px':width===1424?'1280px':'390px'
    const column=width===1424?0:width===448?1:2
    Array.from(row.children).forEach((el,i)=>el.style.display=(width!==2320 && (i<3?i!==0:i!==column+3))?'none':'')
    row.querySelector('.caption span').hidden=width<500
  })
  document.querySelectorAll('[data-size]').forEach(btn=>btn.style.textDecoration=+btn.dataset.size===width?'underline':'none')
}
document.querySelectorAll('[data-size]').forEach(btn=>btn.onclick=()=>{width=+btn.dataset.size;fit();window.scrollTo(0,0)})
window.addEventListener('resize',fit)
fit()
</script>`
await writeFile('dist/mockups.html',markup.replace('<body>', '<body>'+viewer.split('<script>')[0])
  .replace('</body>', '<script>'+viewer.split('<script>')[1]+'</body>'))
if (process.argv.includes('--board')) await writeFile('dist/board.html',markup)
