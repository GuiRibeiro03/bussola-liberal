import test from 'node:test'
import assert from 'node:assert/strict'
import { quizzes, sources } from '../app/content.js'
import { advance, answerLabel, newSession, compare, minimum, scale, overlap } from '../app/quiz.js'

for (const quiz of Object.values(quizzes)) {
  test(quiz.name + ' · estrutura, cobertura e fontes', () => {
    const ids = new Set(quiz.questions.map(q => q.id))
    assert.ok(quiz.questions.length >= 10 && quiz.questions.length <= 20)
    assert.equal(ids.size, quiz.questions.length)
    assert.equal(new Set(quiz.lists.map(l => l.id)).size, quiz.lists.length)
    for (const q of quiz.questions) {
      assert.ok(q.topic.trim() && q.text.trim())
      assert.ok(quiz.lists.some(list => list.positions[q.id]), q.id)
    }
    for (const list of quiz.lists) {
      for (const [id, position] of Object.entries(list.positions)) {
        assert.ok(ids.has(id), id)
        assert.ok(sources[list.source] && list.status, list.id)
        assert.ok(position.evidence.trim() && position.section.trim(), id)
        assert.ok([-2, 2].includes(position.value), id)
      }
    }
  })

  test(quiz.name + ' · responder, concluir e rever sem perder as outras escolhas', () => {
    const data = newSession()
    for (const [i, q] of quiz.questions.entries()) {
      assert.equal(data.index, i)
      assert.equal(data.completed, false)
      advance(data, quiz.questions, i ? 2 : null)
      assert.equal(data.answers[q.id], i ? 2 : null)
    }
    assert.equal(data.completed, true)
    Object.assign(data, { editing: true, completed: false, index: 0 })
    advance(data, quiz.questions, -1)
    assert.equal(data.completed, true)
    assert.equal(data.editing, false)
    assert.equal(data.answers[quiz.questions[0].id], -1)
    assert.equal(data.answers[quiz.questions.at(-1).id], 2)
  })

  test(quiz.name + ' · coincidência, oposição e neutralidade para cada lista', () => {
    for (const list of quiz.lists) {
      const positions = Object.entries(list.positions)
      for (const [factor, expected] of [[1, 100], [-1, 0], [0, 50]]) {
        const answers = Object.fromEntries(positions.map(([id, p]) => [id, p.value * factor]))
        const result = compare(quiz, answers).find(r => r.list === list)
        assert.equal(result.count, positions.length)
        assert.equal(result.score, positions.length < minimum ? null : expected)
      }
    }
  })
}

test('A Lista A distingue coligações, apoio a governos e escolha dos candidatos', () => {
  const { positions } = quizzes.ce.lists.find(l => l.id === 'a')
  assert.equal(positions.aliancas.value, -2)
  assert.equal(positions.apoio.value, 2)
  assert.equal(positions.candidatos.value, 2)
  assert.equal(positions.secretario, undefined)
  assert.equal(positions.impostos, undefined)
})

test('Apenas os quatro compromissos coletivos do resumo de Arroja contam', () => {
  const arroja = quizzes.ce.lists.find(l => l.id === 'ra')
  const leitao = quizzes.ce.lists.find(l => l.id === 'ml')
  assert.equal(arroja.label, 'Lista X')
  assert.deepEqual(Object.keys(arroja.positions).sort(), ['eleitorado', 'execucaoIlab', 'iniciativa', 'servicos'])
  assert.equal(arroja.positions.estudos, undefined)
  assert.equal(arroja.positions.impostos, undefined)
  assert.equal(arroja.positions.centro, undefined)
  assert.deepEqual(leitao.positions, {})
  assert.deepEqual(quizzes.ce.lists.filter(l => l.positions.execucaoIlab).map(l => l.id), ['ra'])
  assert.deepEqual(quizzes.ce.lists.filter(l => l.positions.estudos).map(l => l.id), ['g'])
})

test('As candidaturas sem programa têm ficha, mas não recebem pontuação', () => {
  for (const [quiz, id] of [[quizzes.ce, 'ml'], [quizzes.cn, 'k']]) {
    const answers = Object.fromEntries(quiz.questions.map(q => [q.id, 2]))
    const { list, count, score } = compare(quiz, answers).find(r => r.list.id === id)
    assert.ok(sources[list.source].startsWith('https://'))
    assert.equal(count, 0)
    assert.equal(score, null)
  }
})

test('Arroja tem afinidade calculável com três respostas e nenhuma percentagem com duas', () => {
  const result = answers => compare(quizzes.ce, answers).find(r => r.list.id === 'ra')
  const two = { eleitorado: 2, servicos: -2, iniciativa: null, estudos: 2 }
  assert.equal(result(two).score, null)
  const three = result({ ...two, execucaoIlab: 1 })
  assert.equal(three.count, 3)
  assert.equal(three.score, 58)
  assert.deepEqual(three.matches.map(m => m.points), [100, 0, 75])
})

test('A diferença entre coberturas não implica uma divergência documentada', () => {
  const answers = Object.fromEntries(quizzes.ce.questions.map(q => [q.id, 2]))
  const results = compare(quizzes.ce, answers)
  assert.deepEqual(overlap(results), { shared: 6, different: 0 })
  const alternate = structuredClone(results)
  alternate[1].matches[0].position.value = -2
  assert.deepEqual(overlap(alternate), { shared: 6, different: 1 })
  assert.deepEqual(overlap(compare(quizzes.ce, {})), { shared: 0, different: 0 })
})

test('A média inclui respostas neutras e exclui perguntas passadas e posições desconhecidas', () => {
  const answers = { governo: 1, aliancas: -2, programa: 0, candidatos: -1, centro: null, estudos: 2 }
  const [a, g] = compare(quizzes.ce, answers)
  assert.deepEqual(a.matches.map(m => m.points), [75, 100, 50, 25])
  assert.equal(a.score, 63)
  assert.equal(g.count, 2)
  assert.equal(g.score, null)
  assert.equal(answerLabel(0), 'Nem concordo nem discordo')
  assert.notEqual(answerLabel(0), answerLabel(null))
})

test('Uma sessão sem respostas não dá afinidades nem altera a ordem', () => {
  for (const quiz of Object.values(quizzes)) {
    const response = compare(quiz, Object.fromEntries(quiz.questions.map(q => [q.id, null])))
    assert.ok(response.every(r => r.score === null && r.count === 0))
    assert.deepEqual(response.map(r => r.list.id), quiz.lists.map(l => l.id))
  }
})

test('O progresso é independente e um valor inválido não avança', () => {
  const ce = newSession()
  const cn = newSession()
  advance(ce, quizzes.ce.questions, 0)
  assert.deepEqual(cn, newSession())
  assert.throws(() => advance(cn, quizzes.cn.questions, 5), RangeError)
  assert.equal(cn.index, 0)
  assert.equal(Object.keys(cn.answers).length, 0)
  assert.equal(scale.length, 5)
})
