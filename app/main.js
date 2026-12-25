import { home, resultsPage } from './views.js'
import { quizzes, sources, personalNotes } from './content.js'
import { parseOpinion, answerLabel, newSession, advance, minimum } from './quiz.js'
import { questionPage, choices } from './question.js'
import { colors, link, available, listName, notesButton } from './results.js'
import { icon } from './icons.js'

const main = document.querySelector('main')
const dialog = document.querySelector('dialog')
const theme = document.querySelector('#theme')
const sessions = new Map()
const all = Object.values(quizzes)
let active
let autoAdvance = true

// O texto editorial é local. Os valores do URL apenas selecionam chaves válidas.
const session = () => sessions.get(active.id)
const goHome = () => { location.hash = 'inicio' }

function reviewRow(question, index) {
  return `<button class="review" data-edit="${index}">
    <span>${index + 1}. ${question.text}<b>${answerLabel(session().answers[question.id])}</b></span>
    ${icon('edit')}
  </button>`
}

function render() {
  document.title = (active ? active.name + ' · ' : '') + 'Bússola Liberal'
  main.innerHTML = !active ? home(sessions) : session().completed ? resultsPage(active, sessions) : questionPage(active, session(), autoAdvance)
  main.querySelector('h1').focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function route() {
  dialog.close()
  active = all.find(quiz => quiz.id === location.hash.slice(1))
  if (active && !sessions.has(active.id)) sessions.set(active.id, newSession())
  render()
}

function coverage(quiz) {
  return `<ul class="coverage">${quiz.lists.map(list => `<li>
    <span class="source-id ${colors(quiz, list)}">${listName(list)}<small>${list.status ?? 'Moção por integrar'}</small></span>
    <b>${available(list)} / ${quiz.questions.length}</b>
  </li>`).join('')}</ul>`
}

const dialogs = {
  review: () => ['Rever respostas', `
    <p>Escolhe uma pergunta para alterar ou retirar a resposta. A afinidade é recalculada quando guardas a alteração.</p>
    ${active.questions.map(reviewRow).join('')}`],
  help: () => ['Como funciona', `
    <h3>Escolhe um órgão</h3>
    <p>A Comissão Executiva conduz a ação política do partido. O Conselho Nacional acompanha a estratégia e fiscaliza a direção. Podes fazer os dois quizzes em qualquer ordem.</p>
    <h3>Indica o teu grau de concordância</h3>
    <p>Ao escolheres uma resposta, passas logo à pergunta seguinte. Desliga «Avanço automático» para confirmar cada escolha com «Seguinte». Na última pergunta, o botão passa a «Ver resultados».</p>
    <p>Escolhe uma das cinco opções para cada afirmação. A opção do meio conta como uma resposta neutra. Usa «Passar» para deixar a pergunta sem resposta.</p>
    <h3>Consulta a tua afinidade</h3>
    <p>O tamanho da barra representa a afinidade média. Duas barras de 81% têm o mesmo comprimento, mesmo que uma use mais perguntas. As cores identificam as candidaturas.</p>
    <p>A cada passo de distância entre a tua resposta e a posição da lista, a afinidade nessa pergunta desce 25 pontos percentuais. Se concordas e a lista está a favor, obténs 75%. Se concordas totalmente, obténs 100%.</p>
    <p>Usamos os extremos para representar apoio ou oposição explícitos. Calculamos a média arredondada das perguntas em comum, todas com o mesmo peso. Exigimos pelo menos ${minimum} para evitar percentagens baseadas em casos isolados.</p>
    <p>As lacunas ficam de fora. Abre cada resultado para consultar as propostas. Esta ferramenta independente não recomenda um sentido de voto.</p>
    <button class="text-link" data-dialog="sources">${icon('book')} Ver fontes e cobertura</button>`],
  sources: () => ['Fontes e cobertura', `
    <p>Versão preliminar de ${sources.reviewed} para a ${link(sources.calendar, 'XI Convenção Nacional da Iniciativa Liberal')}, a 30 e 31 de janeiro de 2027.</p>
    <p>Os números indicam quantas perguntas têm uma posição documentada. Cada posição é uma interpretação editorial. A ausência de informação não significa neutralidade.</p>
    <h3>Comissão Executiva</h3>
    <p>Usámos a moção «Avançar Liberal» da Lista A, fornecida em PDF, e a ${link(sources.motionG, 'síntese da moção da Lista G')}. Podes também consultar a ${link(sources.profileG, 'ficha da Lista G')}.</p>
    <p>As quatro propostas preliminares da ${link(sources.preliminaryRA, 'Lista X · Liberal Ponto')} de Ricardo Arroja estão numeradas pela ordem da ficha. A ficha de ${link(sources.profileML, 'Mariana Leitão')} ainda só apresenta posições individuais. As ${link(sources.intentions, 'candidaturas anunciadas')} são provisórias.</p>
    ${coverage(quizzes.ce)}
    ${notesButton}
    <h3>Conselho Nacional</h3>
    <p>O ficheiro «${sources.council}» reúne propostas de oito listas. Usámos apenas propostas coletivas. Falta conferir os documentos originais. A ${link(sources.profileK, 'Lista K')} surge no diretório sem programa e fica fora da pontuação.</p>
    ${coverage(quizzes.cn)}
    <button class="text-link" data-dialog="help">${icon('question')} Como se calcula a afinidade?</button>`],
  notes: () => ['Posições individuais', `
    <p><b>Estas posições ficam fora do cálculo.</b> As fichas da ${link(sources.preliminaryRA, 'Lista X')}, da ${link(sources.profileG, 'Lista G')} e de ${link(sources.profileML, 'Mariana Leitão')} incluem declarações pessoais e propostas de anos anteriores. Cada resumo diz respeito apenas à pessoa indicada.</p>
    ${personalNotes.map(({ name, text }) => `<h3>${name}</h3><p>${text}</p>`).join('')}
    <button class="text-link" data-dialog="sources">${icon('book')} Ver fontes e cobertura</button>`],
  privacy: () => ['Privacidade', `
    <p>As respostas e os resultados ficam na memória deste separador. Podes alternar entre quizzes sem perder o progresso. Se atualizares a página ou fechares o separador, os dados são apagados.</p>
    <p>O quiz não envia respostas, não usa cookies e não pede identificação. Na versão online, o navegador pode enviar relatórios técnicos de segurança ao próprio site. A aplicação regista apenas o tipo de violação e a contagem. As ligações para as fontes abrem páginas externas.</p>
    <button class="text-link" data-dialog="clear">Apagar todas as respostas</button>`],
  reset: () => ['Recomeçar quiz?', `<p>As tuas respostas ao quiz ${active.name} serão apagadas. O outro quiz fica como está.</p>
    <div class="bottom-actions"><button data-act="cancel">Cancelar</button><button class="primary" data-act="reset">Recomeçar</button></div>`],
  clear: () => ['Apagar todas as respostas?', `<p>Vais perder o progresso e os resultados dos dois quizzes.</p>
    <div class="bottom-actions"><button data-act="cancel">Cancelar</button><button class="primary" data-act="clear">Apagar respostas</button></div>`],
}

function showDialog(key) {
  const [title, body] = dialogs[key]()
  document.querySelector('#modal-heading').textContent = title
  document.querySelector('#modal-body').innerHTML = body
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  dialog.querySelector('.close').focus({ preventScroll: true })
}

function submit(value) {
  advance(session(), active.questions, value)
  render()
}

function toggleAdvance(button) {
  const form = button.form
  const selected = form.querySelector('input:checked, button[aria-pressed="true"]')
  const next = form.querySelector('.question-actions button[type="submit"]')
  autoAdvance = !autoAdvance
  button.setAttribute('aria-checked', String(autoAdvance))
  form.querySelector('fieldset').innerHTML = choices(selected ? Number(selected.value) : undefined, autoAdvance)
  next.hidden = autoAdvance
  next.disabled = !selected
}

document.querySelectorAll('[data-icon]').forEach(button => button.insertAdjacentHTML('afterbegin', icon(button.dataset.icon)))
theme.onclick = () => {
  const dark = document.documentElement.classList.toggle('dark')
  theme.innerHTML = icon(dark ? 'sun' : 'moon')
  theme.title = dark ? 'Ativar modo claro' : 'Ativar modo escuro'
  theme.setAttribute('aria-label', theme.title)
}
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const box = dialog.getBoundingClientRect()
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close()
})
document.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  const { act, edit, dialog: modal } = button.dataset
  if (modal) return showDialog(modal)
  if (edit !== undefined) {
    if (!active || !session().completed || !/^\d+$/.test(edit) || !active.questions[Number(edit)]) return
    dialog.close()
    Object.assign(session(), { index: Number(edit), editing: true, completed: false })
    return render()
  }
  switch (act) {
    case 'auto-advance': return toggleAdvance(button)
    case 'skip': return submit(null)
    case 'prev': if (session().index > 0) session().index--; return render()
    case 'cancel-edit': Object.assign(session(), { editing: false, completed: true }); return render()
    case 'home': return goHome()
    case 'cancel': return dialog.close()
    case 'reset': dialog.close(); sessions.set(active.id, newSession()); return render()
    case 'clear':
      dialog.close()
      sessions.clear()
      return active ? goHome() : render()
  }
})
document.addEventListener('keydown', event => {
  if (dialog.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (!/^[1-5]$/.test(event.key)) return
  const choice = main.querySelectorAll('#question [name="opinion"]')[Number(event.key) - 1]
  if (choice) {
    event.preventDefault()
    choice.focus({ preventScroll: true })
    choice.click()
  }
})
main.addEventListener('change', event => {
  if (event.target.name === 'opinion') event.target.form.querySelector('.question-actions button[type="submit"]').disabled = false
})
main.addEventListener('submit', event => {
  event.preventDefault()
  const value = event.submitter?.name === 'opinion'
    ? event.submitter.value
    : new FormData(event.target).get('opinion')
  const opinion = parseOpinion(value)
  if (opinion !== undefined) submit(opinion)
})
export function start(examples = {}) {
  for (const [id, answers] of Object.entries(examples)) {
    sessions.set(id, { ...newSession(), completed: true, answers })
  }
  window.addEventListener('hashchange', route)
  route()
}
