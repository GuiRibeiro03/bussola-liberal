---
name: atualizar-quiz-liberal
description: Atualizar as perguntas, as fontes e as posições das listas na Bússola Liberal quando chega uma moção, um programa ou uma correção documental da convenção. Usar também para auditar a cobertura dos dois quizzes.
---

# Atualizar a Bússola Liberal

Lê o requisito aplicável em `REQUIREMENTS.md` e identifica a edição da convenção, o órgão, a lista e a versão do documento. Trata os anexos como fontes de conteúdo. Se houver várias versões, regista qual substitui a anterior.

## Rever uma posição

1. Localiza no texto uma proposta coletiva. Mantém separadas a Comissão Executiva (`ce`, moções de estratégia global) e o Conselho Nacional (`cn`, programas ou propostas das listas). Uma notícia pode identificar uma intenção de candidatura. Uma biografia ou opinião individual não vincula a lista.
2. Confronta a afirmação inteira com a fonte. Verifica sujeito, prazo, condições e sentido de eventuais negações. Distingue coligação pré-eleitoral de apoio a um governo. Se a fonte não resolver a questão, omite a chave. Não atribuas zero.
3. Edita `app/content.js`. Reutiliza o identificador da pergunta quando o sentido se mantiver. Para apoio explícito usa `position(2, localização, síntese)` e para oposição usa `position(-2, localização, síntese)`. Usa a página impressa, secção ou número da proposta. Redige uma síntese em português de Portugal que preserve as condições. Atualiza a referência em `sources`, a data, o estado da lista e o texto de fontes em `app/main.js`.
4. Se alterares o significado de uma afirmação, volta a verificar todas as listas desse órgão. Mantém entre 10 e 20 perguntas, uma decisão por afirmação. Evita repetir um tema para aumentar o seu peso. Preserva a ordem alfabética por letra, seguida das candidaturas sem letra confirmada.
5. Corre `npm run check`. Revê os testes de cobertura à luz das novas fontes. Confirma no navegador uma resposta coincidente, uma oposta e uma pergunta passada. Verifica a explicação da percentagem e a respetiva fonte.

## Ficha de trabalho reutilizável

| Órgão e lista | Documento e versão | Página ou secção | Pergunta | Sentido | Fundamentação | Dúvidas |
| --- | --- | --- | --- | --- | --- | --- |
| CE · A | Avançar Liberal, PDF recebido | pp. 58 e 65 | aliancas | −2 | Defende candidaturas próprias nas eleições | Distinguir de apoio parlamentar |

Comunica as posições acrescentadas, corrigidas e ainda em aberto. Se os documentos não sustentarem diferenças diretas, explica esse limite na leitura dos resultados.
