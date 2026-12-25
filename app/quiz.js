export const scale = [
  { value: -2, label: 'Discordo totalmente', symbol: '−−' },
  { value: -1, label: 'Discordo', symbol: '−' },
  { value: 0, label: 'Nem concordo nem discordo', symbol: '=' },
  { value: 1, label: 'Concordo', symbol: '+' },
  { value: 2, label: 'Concordo totalmente', symbol: '++' },
]
export const minimum = 3

export function parseOpinion(raw) {
  return scale.find(option => String(option.value) === raw)?.value
}

export function answerLabel(value) {
  return scale.find(item => item.value === value)?.label ?? 'Sem resposta'
}

// null significa "Passar", undefined significa "Ainda por responder".
// A posição documental e a resposta têm de existir para haver comparação.
export function compare(quiz, answers) {
  return quiz.lists.map(list => {
    const matches = []
    for (const question of quiz.questions) {
      const answer = answers[question.id]
      const position = list.positions[question.id]
      if (!position || !scale.some(item => item.value === answer)) continue
      const points = 100 - 25 * Math.abs(answer - position.value)
      matches.push({ question, position, answer, points })
    }
    const count = matches.length
    const score = count < minimum ? null
      : Math.round(matches.reduce((sum, match) => sum + match.points, 0) / count)
    return { list, matches, count, score }
  })
}

// Evita apresentar diferenças de cobertura como divergências políticas.
export function overlap(results) {
  const grouped = new Map()
  for (const { score, matches } of results) {
    if (score === null) continue
    for (const { question, position } of matches) {
      if (!grouped.has(question.id)) grouped.set(question.id, [])
      grouped.get(question.id).push(position.value)
    }
  }
  const shared = [...grouped.values()].filter(values => values.length > 1)
  return {
    shared: shared.length,
    different: shared.filter(values => new Set(values).size > 1).length,
  }
}

export function newSession() {
  return { answers: {}, index: 0, completed: false, editing: false }
}

export function advance(session, questions, value) {
  if (value !== null && !scale.some(item => item.value === value)) {
    throw new RangeError('Resposta inválida')
  }
  const id = questions[session.index].id
  session.answers[id] = value
  if (session.editing || session.index === questions.length - 1) {
    session.completed = true
    session.editing = false
  } else {
    session.index += 1
  }
}
