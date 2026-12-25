import { writeFile } from 'node:fs/promises'
import { palette, colors } from '../app/results.js'

// Uma regra por combinação conhecida, sem atributos style nem CSS fornecido pelo visitante.
const themes = Object.entries(palette).flatMap(([quiz, lists]) =>
  Object.entries(lists).map(([id, [day, night]]) => {
    if (!/^[a-z0-9]+$/i.test(quiz + id) || ![day, night].every(c => /^#[0-9a-f]{6}$/i.test(c))) {
      throw new Error('Invalid palette')
    }
    return `.${colors({id:quiz}, {id})}{--day:${day};--night:${night}}`
  }))
const widths = Array.from({length: 101}, (_, n) => `.meter[aria-valuenow="${n}"]>span{width:${n}%}`)
await writeFile(new URL('../app/indicators.css', import.meta.url), [...themes, ...widths].join('\n') + '\n')
