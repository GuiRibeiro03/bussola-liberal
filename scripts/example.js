// Exemplo local com escolhas fictícias. Este módulo não faz parte do quiz normal.
import { start } from '../app/main.js'
import { exampleAnswers } from './example-answers.js'

document.body.insertAdjacentHTML('afterbegin', `
  <div class="demo"><b>Exemplo com respostas simuladas</b><a href="index.html">Abrir quiz</a></div>
`)
if (!location.hash) location.replace('#ce')
start(exampleAnswers)
