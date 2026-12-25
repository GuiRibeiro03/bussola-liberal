# Requisitos da Bússola Liberal

Versão inicial para a XI Convenção Nacional da Iniciativa Liberal. O objetivo é permitir a um membro confrontar as suas ideias com compromissos documentados. A aplicação é independente e não recomenda um voto.

## Requisitos da primeira versão

| ID | Necessidade | Critério de aceitação |
| --- | --- | --- |
| R01 | Escolher o órgão | A página inicial apresenta dois quizzes independentes. Cada um inclui 10 a 20 afirmações, o órgão, o âmbito e a duração estimada. |
| R02 | Responder ao ritmo do membro | Existe uma afirmação por ecrã, com tema, progresso, cinco graus de concordância, possibilidade de passar, voltar atrás e retomar no mesmo separador. |
| R03 | Preservar a intenção do documento | Cada posição tem uma fonte, uma página ou secção e uma justificação. Opiniões individuais, lacunas, documentos de outra eleição e ambiguidades não geram posições. |
| R04 | Explicar os resultados | Cada lista mostra o número de perguntas usadas e a afinidade quando esta é calculável. O detalhe apresenta a resposta, a posição, a contribuição e a evidência. |
| R05 | Distinguir falta de dados de discordância | A média só inclui perguntas respondidas com posição documentada. Não se mostra uma percentagem abaixo de três comparações. Quando não há divergências observadas, a aplicação explica o efeito da cobertura. |
| R06 | Rever escolhas | É possível modificar ou retirar uma resposta nos resultados e recalcular. Recomeçar um quiz preserva o outro. Apagar tudo exige confirmação. |
| R07 | Preservar a privacidade | Respostas e resultados só existem em memória. Não há identificadores pessoais, cookies, métricas externas ou envio de opiniões. As ligações a fontes abrem por iniciativa do leitor. |
| R08 | Garantir acesso | O fluxo funciona em português de Portugal, num ecrã estreito ou largo, com teclado e com rato ou toque. Cada escolha tem um rótulo textual. |
| R09 | Permitir manutenção | Uma única fonte de dados alimenta perguntas e posições. Os testes verificam as referências, a escala e casos sem dados. O HTML gerado abre sem servidor. |
| R13 | Escolher como avançar | O interruptor «Avanço automático» começa ligado nos dois quizzes. Ao escolher uma resposta, o quiz avança ou apresenta os resultados no fim, sem botão de confirmação. Com o interruptor desligado, «Seguinte» ou «Ver resultados» fica disponível depois da escolha. Mudar de modo mantém a seleção e a pergunta atual. A revisão a partir dos resultados mantém a confirmação explícita. |

## Segurança de publicação

| ID | Necessidade | Critério de aceitação |
| --- | --- | --- |
| R14 | Manter o acesso público e anónimo | Os dois quizzes funcionam com CSP restritiva, sem cookies da aplicação, contas, envio de opiniões ou recursos de terceiros. O coletor técnico rejeita dados inválidos e só regista categorias e contagens. |
| R15 | Publicar uma versão verificável | A compilação valida o HTML, as referências locais, SRI e os cabeçalhos. A verificação remota exige HTTPS, HSTS, cadeia válida e certificado com mais de 14 dias de validade. |

## Apresentação dos resultados nos dois quizzes

| ID | Necessidade | Critério de aceitação |
| --- | --- | --- |
| R10 | Comparar a afinidade visualmente | Cada candidatura com resultado apresenta uma barra horizontal numa escala comum de 0 a 100% e a percentagem em destaque. O preenchimento acompanha o valor apresentado, incluindo após a revisão de respostas. |
| R11 | Identificar cada candidatura | Cada lista tem uma cor própria, estável quando os valores mudam. O nome e a letra, quando disponível, permanecem legíveis em modo claro e escuro, mesmo sem distinguir as cores. |
| R12 | Separar afinidade e número de comparações | Abaixo da barra, uma legenda indica quantas perguntas entraram na média. Com 77% de afinidade em 11 das 18 perguntas, a barra preenche 77% e a legenda diz «Cálculo baseado em 11 das 18 perguntas». Quando faltam dados, aparece «Dados insuficientes» com o motivo, sem barra. Uma afinidade calculada de 0% mantém a indicação numérica. |

## Decisões de produto a rever com novas fontes

As 18 perguntas da Comissão Executiva e as 15 do Conselho Nacional podem mudar com a leitura de novas moções e programas. O limiar de três perguntas é uma opção editorial da primeira versão. A aplicação apresenta primeiro as candidaturas com afinidade calculada e, a seguir, as que têm dados insuficientes. Em cada grupo segue a ordem alfabética das letras, com as candidaturas sem letra confirmada no fim. A secção de posições individuais em «Fontes» serve apenas de contexto e fica separada do cálculo.

Uma posição a favor corresponde a +2 e uma posição contra a −2. A escala do utilizador contém os valores inteiros de −2 a +2. Em cada par válido, a afinidade é `100 − 25 × |resposta − posição|`. Arredonda-se a média no final. Uma resposta neutra conta. Uma pergunta passada fica de fora.

## Modelo para um novo requisito

Copiar e preencher ao introduzir uma alteração.

- **Identificador e título** — Rxx e nome curto.
- **Necessidade** — quem precisa de fazer o quê e porquê.
- **Âmbito** — órgão, tema, versão e fonte aplicável.
- **Aceitação** — dado o estado inicial, quando o membro realiza a ação, qual é o resultado observável.
- **Caso limite** — como se comporta sem fonte ou sem resposta.
- **Validação** — teste automático ou percurso manual reproduzível.
- **Estado** — proposto, em curso ou verificado.
