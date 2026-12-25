# Bússola Liberal

Uma SPA independente em português de Portugal para explorar as propostas das listas à Comissão Executiva e ao Conselho Nacional da Iniciativa Liberal.

## Experimentar

Abre [dist/index.html](dist/index.html) diretamente no navegador. A cópia gerada inclui o JavaScript, o CSS, as ilustrações e a fonte DM Sans. Funciona sem rede. As referências externas exigem Internet.

Escolhe um órgão, responde às afirmações e abre «Detalhes» para consultar os pontos e as fontes de cada comparação. Em «Rever respostas» podes alterar ou retirar uma resposta. As respostas ficam apenas na memória do separador. Recarregar a página apaga o progresso dos dois quizzes.

O «Avanço automático» começa ligado. Cada escolha abre a próxima pergunta e a última abre os resultados. Desliga o interruptor para confirmar as respostas com «Seguinte» ou, na última pergunta, com «Ver resultados». A preferência aplica-se aos dois quizzes até recarregares ou fechares o separador. Ao rever uma resposta nos resultados, confirma a mudança com «Guardar alteração».

Para experimentar os resultados sem preencher o quiz, abre [dist/exemplo.html](dist/exemplo.html). Esta demonstração usa respostas simuladas para os dois órgãos. Com os dados atuais, a Lista G e a Lista X têm 81% de afinidade na demonstração. As barras têm o mesmo comprimento e as legendas indicam que entraram 9 e 4 perguntas no cálculo, respetivamente.

As cores servem para identificar as listas e foram escolhidas para esta aplicação. Cada barra usa uma escala de 0 a 100%. Com menos de três comparações, a candidatura aparece com «Dados insuficientes» e uma explicação. Uma afinidade calculada de 0% tem uma barra vazia e a percentagem visível.

## Cobertura em 23 de dezembro de 2026

| Órgão | Perguntas | Posições documentadas por lista |
| --- | ---: | --- |
| Comissão Executiva | 18 | A 11, G 9, X 4, Mariana Leitão 0 |
| Conselho Nacional | 15 | C 6, E 5, I 3, K 0, L 5, M 1, N 1, P 4, S 1 |

A Lista A de Tiago Romão foi codificada a partir da moção *Avançar Liberal* fornecida em PDF. A Lista G de Margarida Pouseiro usa a [síntese preliminar da candidatura](https://lista-g-il.pt/mocao). O novo resumo confirma as posições da Lista G já registadas.

Para Ricardo Arroja, a fonte é a secção «Propostas da candidatura» do resumo preliminar fornecido em 23 de dezembro, conferido na [ficha da Lista X · Liberal Ponto](https://liberal-eleicoes.com/candidaturas/ricardo-arroja/). As referências seguem a ordem dos quatro pontos originais. A tutela do iLab e a participação do gabinete na execução de propostas são duas decisões distintas.

| Proposta | Tema | Outras fontes com posição documentada |
| --- | --- | --- |
| 1 | Alargamento do eleitorado | Lista A, p. 67 |
| 2 | Liberdade de iniciativa e criação de riqueza | Lista A, pp. 20 e 61 |
| 3 | Consulta aos profissionais dos serviços públicos nos primeiros 90 dias | Nenhuma |
| 4 | Participação do iLab na preparação e execução de propostas | Nenhuma |

O material recebido sobre [Mariana Leitão](https://liberal-eleicoes.com/candidaturas/mariana-leitao/) contém apenas posições individuais. Estas e as outras declarações pessoais estão acessíveis em **Fontes → Consultar posições individuais**, sem influência na pontuação. A [notícia sobre as candidaturas](https://observador.pt/2026/12/17/il-mariana-leitao-confiante-de-que-sera-candidata-a-primeira-ministra-nas-proximas-legislativas/) serve de contexto.

O ficheiro fornecido *Lista Conselho Nacional.rtf* distingue resumos de programas e propostas preliminares de oito listas. As referências numeram as propostas na ordem em que surgem dentro de cada lista. O anexo não identifica quem encabeça a Lista S. O texto biográfico sem identificação na secção da Lista N ficou de fora. A [Lista K](https://liberal-eleicoes.com/candidaturas/cn-k/) consta do diretório sem programa e sem cabeça de lista confirmado.

**Limite de interpretação.** A e G coincidem nas quatro afirmações que partilham. A e a candidatura de Ricardo Arroja coincidem nas duas que partilham. Não há perguntas em comum entre G e Arroja. Também não há oposição explícita entre as posições coletivas registadas para o Conselho. As diferenças de percentagem refletem os temas cobertos. A versão atual é um protótipo editorial.

A referência da edição é o [calendário da XI Convenção](https://iniciativaliberal.pt/partido/eventos/xi-convencao-nacional/). Os documentos recebidos não são distribuídos no HTML. Cada resultado indica a página ou a proposta e explica a leitura feita.

## Desenvolver

Usa Node.js 24 e npm. A única dependência de desenvolvimento direta é o esbuild.

```sh
npm ci --include=dev --ignore-scripts
npm run dev
```

O servidor local apresenta a pasta `app/` em `http://127.0.0.1:5173/`. Atualiza a página depois de editar os ficheiros. As rotas `#ce` e `#cn` abrem diretamente cada quiz.

```sh
npm test
npm run build
npm run check
```

O último comando gera o quiz autónomo, a demonstração e a galeria de ecrãs, corre os testes e verifica a compilação para a Vercel. Evita editar diretamente os ficheiros gerados. Ao acrescentar uma lista, associa ao seu identificador em `palette` uma cor para cada modo. Mantém o identificador se uma candidatura passar a ter uma letra confirmada.

## Vercel e segurança

O [guia de segurança](SECURITY.md) explica os cabeçalhos, a integridade dos recursos, o tratamento de relatórios CSP, os controlos de publicação e a resposta a incidentes. A Vercel usa `npm run build:vercel` e publica apenas `.site/` e a função `/api/csp-report`. Reserva `dist/` para utilização local. Os testes não requerem segredos ou contas de utilizador.

Usa `npm run preview` para rever a política de produção no navegador e `npm run security` para os testes HTTP locais. Após publicar, executa `npm run security:live -- https://quiz.example.org` com o teu domínio real. Os relatórios ficam em `reports/`.

## Estrutura

| Ficheiro | Responsabilidade |
| --- | --- |
| [app/content.js](app/content.js) | Perguntas, listas, referências e posições |
| [app/quiz.js](app/quiz.js) | Sessões, escala, afinidade e deteção de divergências |
| [app/main.js](app/main.js) | Navegação, formulários, revisão, fontes e privacidade |
| [app/question.js](app/question.js) | Perguntas e opções de resposta nos modos automático e manual |
| [app/results.js](app/results.js) | Cores das listas, barras, explicações e detalhe dos resultados |
| [scripts/example-answers.js](scripts/example-answers.js) | Respostas simuladas, usadas apenas pela demonstração e pelos testes |
| [app/style.css](app/style.css) | Layout responsivo e temas claro e escuro |
| [tests/quiz.test.js](tests/quiz.test.js) | Validações dos dados, da navegação e do cálculo |
| [tests/question.test.js](tests/question.test.js) | Controlos de avanço, regresso à pergunta e revisão |
| [tests/results.test.js](tests/results.test.js) | Cores, proporções, legendas e revisão das respostas simuladas |
| [REQUIREMENTS.md](REQUIREMENTS.md) | Requisitos, critérios de aceitação e modelo reutilizável |
| [PLAN.md](PLAN.md) | Plano de revisão, validação e modelo de tarefa |
| [SKILL.md](.agents/skills/atualizar-quiz-liberal/SKILL.md) | Procedimento e ficha para integrar fontes numa nova edição |

Exemplo de pedido ao Codex — «Usa $atualizar-quiz-liberal para verificar a nova moção anexa e atualizar apenas as posições sustentadas pelo documento.»

A fonte [DM Sans](app/assets/DM-Sans-LICENSE.txt) é distribuída com a licença SIL Open Font License 1.1. As ilustrações SVG foram criadas para esta aplicação.
