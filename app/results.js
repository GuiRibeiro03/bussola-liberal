import { answerLabel, minimum, overlap } from './quiz.js'
import { icon } from './icons.js'
import { sources } from './content.js'

// As cores identificam candidaturas, independentemente da ordem ou afinidade.
// A segunda variante mantém a mesma família de cor sobre o fundo escuro.
export const palette = {
  ce: {
    a:  ['#126cdb', '#64b0ff'],
    g:  ['#8041d6', '#bb94ff'],
    ra: ['#ca5908', '#ffa55f'],
    ml: ['#008674', '#48dac1'],
  },
  cn: {
    c: ['#087aab', '#63ccff'],
    e: ['#bf326a', '#ff84b5'],
    i: ['#5256ca', '#9fa9ff'],
    k: ['#697923', '#c4db62'],
    l: ['#00815d', '#59d5a5'],
    m: ['#9a39ac', '#e194f4'],
    n: ['#ad591b', '#ffb571'],
    p: ['#c3373b', '#ff8d8a'],
    s: ['#366c84', '#89c3db'],
  },
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHTML = text => String(text).replace(/[&<>"']/g, c => entities[c])

export function link(url, label) {
  const parsed = new URL(url)
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw Error('Invalid source URL')
  return `<a href="${escapeHTML(parsed.href)}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)}</a>`
}
export const available = list => Object.keys(list.positions).length
export const listName = list => [list.label, list.name].filter(Boolean).join(' · ')
export const notesButton = `<button class="text-link" data-dialog="notes">${icon('book')} Consultar posições individuais</button>`

export function colors(quiz, list) {
  return `list-${quiz.id}-${list.id}`
}

function evidence(list, entry, quiz) {
  const { question, position, answer, points } = entry
  const source = sources[list.source]
  const reference = source.startsWith('https://') ? link(source, list.status) : source
  const number = quiz.questions.indexOf(question) + 1
  return `<article class="evidence">
    <div class="points"><span>Pergunta ${number} · ${question.topic}</span><b>${points} / 100 pontos</b></div>
    <h3>${question.text}</h3>
    <dl class="answer-pair">
      <div><dt>A tua resposta</dt><dd>${answerLabel(answer)}</dd></div>
      <div><dt>Posição da lista</dt><dd>${position.value > 0 ? 'A favor' : 'Contra'}</dd></div>
    </dl>
    <p>${position.evidence}</p>
    <small>${[reference, list.label, position.section].filter(Boolean).join(' · ')}</small>
  </article>`
}

const questionsText = n => n === 1 ? '1 pergunta' : n + ' perguntas'

function calculation(quiz, { list, matches, count, score }) {
  const total = quiz.questions.length
  const skipped = available(list) - count
  const unknown = total - available(list)
  const sum = matches.reduce((n, m) => n + m.points, 0)
  return `<div class="calculation">
    ${score === null
      ? `<b>É preciso comparar pelo menos ${minimum} respostas.</b>`
      : `<b>${sum} de ${count * 100} pontos possíveis · ${score}%</b>
         <p>Cada pergunta vale até 100 pontos. A afinidade é a média dos pontos, arredondada à unidade.</p>`}
    ${unknown ? `<p>Sem posição documentada da lista em ${questionsText(unknown)}.</p>` : ''}
    ${skipped ? `<p>Deixaste ${questionsText(skipped)} com posição documentada por responder.</p>` : ''}
  </div>`
}

function missingReason(list, count) {
  const known = available(list)
  if (!known) return list.status
  if (known < minimum) return `Só há posição documentada em ${questionsText(known)}.`
  return `Respondeste a ${count} das ${known} perguntas com posição documentada.`
}

export function resultRow(quiz, result) {
  const { list, score, matches, count } = result
  const valid = score !== null
  const total = quiz.questions.length
  const badge = list.label || list.name.split(' ').map(word => word[0]).join('')
  const name = list.name ? `<b>${list.name}</b>` : ''
  const caption = valid ? `Cálculo baseado em ${count} das ${total} perguntas` : missingReason(list, count)
  return `<details class="result${valid ? '' : ' insufficient'} ${colors(quiz, list)}">
    <summary aria-label="Detalhes de ${escapeHTML(listName(list))}. ${valid ? score + '% de afinidade' : 'Dados insuficientes'}. ${escapeHTML(caption)}">
      <span class="result-title">
        <span class="identity"><span class="list-badge">${badge}</span>${name}</span>
        ${valid ? `<strong class="percent">${score}%</strong>` : '<span class="unscored">Dados insuficientes</span>'}
      </span>
      ${valid ? `<span class="meter" role="meter" aria-label="Afinidade com ${listName(list)}"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}" aria-valuetext="${score}%">
        <span></span></span>` : ''}
      <span class="result-meta">
        <span>${caption}</span>
        <span class="disclosure"><span class="closed-text">Detalhes</span><span class="open-text">Fechar</span>${icon('fold')}</span>
      </span>
    </summary>
    <div class="detail-body">
      ${available(list) === 0 ? `
        <p>Ainda não há propostas coletivas desta candidatura para calcular a afinidade.</p>
        ${quiz.id === 'ce' ? notesButton : link(sources[list.source], 'Consultar ficha da candidatura')}` : `
        ${calculation(quiz, result)}
        ${matches.map(m => evidence(list, m, quiz)).join('')}`}
    </div>
  </details>`
}

function explain(results) {
  const scored = results.filter(r => r.score !== null)
  if (!scored.length) return `Para calcular uma percentagem, são precisas ${minimum} respostas sobre temas em que a mesma lista tenha uma posição documentada.`
  if (scored.length === 1) return 'Só uma candidatura tem dados suficientes. Podes abrir os detalhes para ver que respostas contaram.'
  const { shared, different } = overlap(results)
  if (!shared) return 'As listas com resultado não têm perguntas em comum. A comparação direta das percentagens é limitada.'
  if (different === 0) return 'Nas perguntas em comum, as listas com resultado coincidem. As diferenças entre as médias vêm dos temas que cada lista aborda.'
  return 'Os temas podem variar entre listas. Abre os detalhes de cada candidatura para ver as perguntas e as fontes.'
}

export function comparisonPanel(quiz, results) {
  const scored = results.filter(r => r.score !== null)
  const missing = results.filter(r => r.score === null)
  const rows = group => group.map(r => resultRow(quiz, r)).join('')
  return `<div class="result-layout">
    <section aria-label="Afinidade por candidatura" class="panel comparisons">
      ${scored.length ? rows(scored) : `<div class="empty">
        ${icon('list')}<h2>Ainda não há resultados</h2>
        <p>${explain(results)}</p>
        <button class="primary" data-dialog="review">Rever respostas</button>
      </div>`}
      ${rows(missing)}
    </section>
    <aside class="panel guide">
      <div class="illustration" aria-hidden="true"></div>
      <div class="guide-content">
        <h2>Como ler os resultados</h2>
        <p>A barra mostra a tua afinidade média com cada lista. A legenda indica quantas perguntas entraram no cálculo.</p>
        ${scored.length ? `<h3>${icon('info')} Resultados preliminares</h3><p>${explain(results)}</p>` : ''}
        <div class="guide-actions">
          <button data-dialog="help">${icon('question')} Como se calcula?</button>
          <button data-dialog="sources">${icon('book')} Fontes e cobertura</button>
        </div>
      </div>
    </aside>
  </div>`
}
