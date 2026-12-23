import { scale } from './quiz.js'
import { icon } from './icons.js'

// Em modo automático, cada opção é uma ação. A tecla Tab percorre as
// respostas sem as selecionar e é possível repetir a escolha ao voltar atrás.
export function choices(selected, automatic) {
  return scale.map(({ value, label, symbol }, i) => {
    const text = `<span class="symbol" aria-hidden="true">${symbol}</span><span>${label}</span><kbd aria-hidden="true">${i + 1}</kbd>`
    if (automatic) {
      return `<button class="choice" type="submit" name="opinion" value="${value}"
        aria-pressed="${selected === value}">${text}</button>`
    }
    return `<label class="choice">
      <input type="radio" name="opinion" value="${value}" ${selected === value ? 'checked' : ''}>
      ${text}
    </label>`
  }).join('')
}

export function questionPage(quiz, data, autoAdvance) {
  const { questions, name, id } = quiz
  const { index, editing, answers } = data
  const automatic = autoAdvance && !editing
  const current = questions[index]
  const number = index + 1
  const saved = answers[current.id]
  const finish = number === questions.length || editing
  const next = editing ? 'Guardar alteração' : finish ? 'Ver resultados' : 'Seguinte'
  return `<div class="flow ${id}">
    <aside class="journey">
      <div class="organ">${icon('ballot')}${name}</div>
      <div class="progress-label">${editing ? 'A rever a pergunta' : 'Pergunta'} <b>${number} <span>de ${questions.length}</span></b></div>
      <div class="steps" role="progressbar" aria-label="Pergunta atual" aria-valuenow="${number}" aria-valuemin="1" aria-valuemax="${questions.length}">
        ${questions.map((q, i) => `<span class="${i === index ? 'current' : answers[q.id] === null ? 'skipped' : Number.isInteger(answers[q.id]) ? 'answered' : ''}"></span>`).join('')}
      </div>
      <div class="illustration" aria-hidden="true"></div>
    </aside>
    <div class="questions">
      <div class="step-nav"><b class="eyebrow">${current.topic}</b>
        <button data-act="home">${icon('close')} Sair do quiz</button>
      </div>
      <form id="question">
        <h1 tabindex="-1" id="statement">${current.text}</h1>
        <div class="answer-tools">
          <p class="scale-hint">Até que ponto concordas?</p>
          ${editing ? '' : `<button type="button" class="auto-switch" role="switch" aria-checked="${automatic}" data-act="auto-advance">
            Avanço automático<span aria-hidden="true"></span>
          </button>`}
        </div>
        <fieldset aria-labelledby="statement">${choices(saved, automatic)}</fieldset>
        <div class="question-actions${finish ? ' finish' : ''}">
          ${editing ? '<button type="button" data-act="cancel-edit">Cancelar</button>' :
            `<button type="button" data-act="prev" ${index ? '' : 'disabled'}>${icon('arrow')}Anterior</button>`}
          ${editing && !Number.isInteger(saved) ? '' : `<button type="button" data-act="skip">${editing ? 'Retirar resposta' : 'Passar'}${icon('arrow')}</button>`}
          <button class="primary" type="submit" ${automatic ? 'hidden' : ''} ${Number.isInteger(saved) ? '' : 'disabled'}>${next}</button>
        </div>
      </form>
    </div>
  </div>`
}
