import test from 'node:test'
import assert from 'node:assert/strict'
import { quizzes } from '../app/content.js'
import { compare, minimum } from '../app/quiz.js'
import { colors, palette, resultRow, comparisonPanel } from '../app/results.js'
import { exampleAnswers } from '../scripts/example-answers.js'

const { ce, cn } = quizzes

test('Cada candidatura tem cores próprias em ambos os modos', () => {
  const entries = [ce, cn].flatMap(quiz => quiz.lists.map(l => palette[quiz.id][l.id]))
  for (const mode of [0, 1]) {
    const shades = entries.map(pair => pair[mode])
    for (const color of shades) assert.match(color, /^#[a-f0-9]{6}$/i)
    assert.equal(new Set(shades).size, entries.length)
  }
})

for (const quiz of [ce, cn]) {
  test(quiz.name + ' · a legenda conta perguntas e a barra representa a afinidade', () => {
    const answers = exampleAnswers[quiz.id]
    assert.deepEqual(Object.keys(answers).sort(), quiz.questions.map(q => q.id).sort())
    const results = compare(quiz, answers)
    for (const result of results) {
      const { count, score, list } = result
      const row = resultRow(quiz, result)
      assert.ok(row.includes(colors(quiz, list)))
      if (count < minimum) {
        assert.match(row, /Dados insuficientes/)
        assert.doesNotMatch(row, /role="meter"|class="percent"/)
      } else {
        assert.ok(row.includes('Cálculo baseado em ' + count + ' das ' + quiz.questions.length + ' perguntas'))
        assert.match(row, /role="meter"/)
        assert.ok(row.includes('aria-valuenow="' + score + '"'))
        assert.doesNotMatch(row, / style=/)
        assert.equal(row.match(/class="evidence"/g).length, count)
      }
    }
  })
}

test('Dois resultados de 81% têm barras iguais com 9 e 4 comparações', () => {
  const results = compare(ce, exampleAnswers.ce)
  assert.deepEqual(results.map(r => [r.score, r.count]), [[77, 11], [81, 9], [81, 4], [null, 0]])
  const panel = comparisonPanel(ce, results)
  assert.equal(panel.match(/aria-valuenow="81"/g).length, 2)
  assert.match(panel, /850 de 1100 pontos possíveis · 77%/)
})

test('Rever uma resposta mantém as cores e atualiza só as barras afetadas', () => {
  const before = compare(ce, exampleAnswers.ce)
  const after = compare(ce, { ...exampleAnswers.ce, governo: -2 })
  assert.deepEqual(after.map(r => r.score), [70, 72, 81, null])
  after.forEach((result, i) => {
    const row = resultRow(ce, result)
    assert.ok(row.includes(colors(ce, before[i].list)))
    if (i < 2) assert.ok(row.includes('aria-valuenow="' + result.score + '"'))
    else assert.equal(row, resultRow(ce, before[i]))
  })
})

test('Discordância total mostra 0%, sem confundir a falta de respostas com um resultado', () => {
  const positions = Object.entries(ce.lists[0].positions).slice(0, minimum)
  const answers = Object.fromEntries(positions.map(([id, p]) => [id, -p.value]))
  const row = resultRow(ce, compare(ce, answers)[0])
  assert.match(row, /aria-valuenow="0"/)
  assert.doesNotMatch(row, / style=/)
  assert.doesNotMatch(row, /Dados insuficientes/)
  const empty = comparisonPanel(ce, compare(ce, {}))
  assert.doesNotMatch(empty, /role="meter"/)
  assert.match(empty, /Ainda não há resultados/)
  assert.equal(empty.match(/data-dialog="review"/g).length, 1)
})
