import { quizzes } from './content.js'
import { compare } from './quiz.js'
import { comparisonPanel } from './results.js'
import { icon } from './icons.js'

const privacy = `<p class="private">${icon('shield')} As tuas respostas ficam apenas neste dispositivo.</p>`
const answerCount = data => Object.values(data.answers).filter(a => a !== null).length
const heading = name => `<div class="eyebrow">${name}</div>`

function card(quiz, data) {
  const action = !data ? 'Começar quiz' : data.completed ? 'Ver resultados' : 'Continuar quiz'
  return `<article class="card ${quiz.id}">
    <div class="illustration" aria-hidden="true"></div>
    <div class="card-content">
      ${data ? `<div class="metadata resume">
        <span>${icon(data.completed ? 'check' : 'list')}${data.completed ? 'Concluído' : 'Em curso'} · ${answerCount(data)} de ${quiz.questions.length} respostas</span>
      </div>` : `<div class="metadata">
        <span>${icon('list')}${quiz.questions.length} perguntas</span>
        <span>${icon('clock')}${quiz.minutes} min</span>
        <span>${icon('users')}${quiz.lists.length} listas</span>
      </div>`}
      <h2>${quiz.name}</h2>
      <p>${quiz.description}</p>
      <a class="primary" aria-label="${action} · ${quiz.name}" href="#${quiz.id}">${action}${icon('arrow')}</a>
    </div>
  </article>`
}

export function home(sessions) {
  return `<div class="home wrap">
    <div class="hero">
      ${heading('XI Convenção Nacional da IL')}
      <h1 tabindex="-1">Qual é a <br>tua <em>lista?</em></h1>
      <p>Escolhe um órgão e compara as tuas ideias com as propostas das listas.</p>
      ${privacy}
    </div>
    <div class="cards">${Object.values(quizzes).map(quiz => card(quiz, sessions.get(quiz.id))).join('')}</div>
  </div>`
}

export function resultsPage(active, sessions) {
  const { questions, name, id } = active
  const data = sessions.get(id)
  const count = answerCount(data)
  const results = compare(active, data.answers)
  const other = Object.values(quizzes).find(q => q !== active)
  const otherData = sessions.get(other.id)
  return `<div class="results wrap ${id}">
    <div class="results-header">
      <div>
        <p class="organ">${icon('ballot')}${name}</p>
        <h1 tabindex="-1">A tua <em>afinidade</em></h1>
      </div>
      <div class="results-tools">
        <p class="stats">${count} de ${questions.length} perguntas respondidas</p>
        ${results.some(r => r.score !== null) ? `<button class="outline" data-dialog="review">${icon('edit')} Rever respostas</button>` : ''}
      </div>
    </div>
    ${comparisonPanel(active, results)}
    <div class="bottom-actions">
      <button data-act="home">${icon('home')} Início</button>
      <button data-dialog="reset">${icon('refresh')} Recomeçar quiz</button>
      <a class="primary ${other.id}" href="#${other.id}">${otherData?.completed ? 'Resultados' : 'Quiz'} · ${other.name}${icon('arrow')}</a>
    </div>
    ${privacy}
  </div>`
}
