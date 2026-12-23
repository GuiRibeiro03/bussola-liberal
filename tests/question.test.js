import test from 'node:test'
import assert from 'node:assert/strict'
import { quizzes } from '../app/content.js'
import { advance, newSession } from '../app/quiz.js'
import { questionPage } from '../app/question.js'

for (const quiz of Object.values(quizzes)) {
  test(quiz.name + ' · em automático cada resposta avança e o botão de confirmação fica oculto', () => {
    const data = newSession()
    const first = questionPage(quiz, data, true)
    assert.match(first, /role="switch" aria-checked="true"/)
    assert.equal(first.match(/type="submit" name="opinion"/g).length, 5)
    assert.match(first, /type="submit" hidden[^>]*>Seguinte/)
    data.index = quiz.questions.length - 1
    assert.match(questionPage(quiz, data, true), /type="submit" hidden[^>]*>Ver resultados/)
  })

  test(quiz.name + ' · o modo manual permite confirmar, voltar atrás e manter uma escolha neutra', () => {
    const data = newSession()
    const first = questionPage(quiz, data, false)
    assert.match(first, /role="switch" aria-checked="false"/)
    assert.equal(first.match(/type="radio" name="opinion"/g).length, 5)
    assert.match(first, /type="submit"\s+disabled>Seguinte/)
    advance(data, quiz.questions, 0)
    data.index--
    const manual = questionPage(quiz, data, false)
    assert.match(manual, /value="0" checked/)
    assert.match(manual, /type="submit"\s*>Seguinte/)
    assert.match(questionPage(quiz, data, true), /value="0"\s+aria-pressed="true"/)
    data.index = quiz.questions.length - 1
    assert.match(questionPage(quiz, data, false), /type="submit"\s+disabled>Ver resultados/)
  })
}

test('A revisão a partir dos resultados exige confirmação em ambos os modos', () => {
  const data = { ...newSession(), editing: true }
  for (const automatic of [true, false]) {
    const page = questionPage(quizzes.ce, data, automatic)
    assert.doesNotMatch(page, /role="switch"|type="submit" name="opinion"/)
    assert.match(page, /Cancelar/)
    assert.match(page, /Guardar alteração/)
  }
})
