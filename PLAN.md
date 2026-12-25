# Plano da Bússola Liberal

## 1. Protótipo local

- [x] Estruturar a SPA, os questionários e as sessões independentes.
- [x] Integrar a moção da Lista A e a síntese da Lista G à Comissão Executiva.
- [x] Integrar as quatro propostas preliminares da candidatura de Ricardo Arroja, rever a cobertura da Lista A e separar as declarações individuais.
- [x] Identificar as propostas coletivas das oito listas no resumo do Conselho Nacional.
- [x] Implementar o cálculo, as justificações, a revisão e a eliminação de respostas.
- [x] Ativar o avanço automático por defeito, permitir alternar para o modo manual e testar a navegação e a última pergunta nos dois modos.
- [x] Gerar uma versão HTML autónoma e validar o cálculo com testes automatizados.

## 2. Revisão documental antes da divulgação

- [ ] Conferir as candidaturas admitidas no [calendário da XI Convenção](https://iniciativaliberal.pt/partido/eventos/xi-convencao-nacional/) e nos documentos da organização. Atualizar nomes, letras e desistências.
- [ ] Verificar se há nova versão da moção da Lista A. Substituir a síntese da Lista G e o resumo de Ricardo Arroja pelos textos integrais. Integrar a moção da candidatura de Mariana Leitão quando estiver disponível.
- [ ] Obter os programas originais das listas C, E, I, K, L, M, N, P e S. Conferir os números das propostas e trocar as referências ao resumo por páginas ou ligações públicas.
- [ ] Rever em especial as listas M, N e S, com apenas uma posição documentada cada. Incluir uma proposta adicional apenas se trouxer uma escolha política distinta.
- [ ] Procurar divergências explícitas entre listas sobre as mesmas afirmações. Rever a formulação e a cobertura de todas as candidaturas afetadas. Manter as lacunas visíveis.
- [ ] Fazer uma segunda leitura das atribuições, incluindo as afirmações negativas. Registar dúvidas e respetivas decisões.

## 3. Apresentação dos resultados nos dois quizzes

Os requisitos R10 a R12 aplicam-se à versão atual. À medida que chegarem novas moções e programas, rever as perguntas, as posições e as respetivas fontes.

- [x] Atribuir uma cor estável a cada candidatura e verificar o contraste nos temas claro e escuro.
- [x] Mostrar a afinidade em percentagem e numa barra horizontal proporcional. Explicar separadamente quantas perguntas serviram de base ao cálculo.
- [x] Manter acessíveis as respostas, as posições das listas e as fontes. Distinguir um resultado de 0% de um caso sem dados suficientes.
- [x] Confirmar em ecrãs estreitos e largos que duas candidaturas com 81% têm barras iguais, mesmo que uma média use 9 perguntas e a outra use 4. Rever uma resposta e verificar a atualização da barra.

## 4. Validação de cada edição

- [ ] Executar `npm run check` e abrir `dist/index.html` sem ligação à Internet.
- [ ] Ajustar as respostas simuladas em `scripts/example-answers.js` se mudarem as perguntas. Conferir os resultados de `dist/exemplo.html` e os valores esperados nos testes com as novas fontes.
- [ ] Em telemóvel e computador, experimentar ambas as rotas, a navegação por teclado, uma pergunta passada, a revisão e a limpeza dos dados.
- [ ] Conferir duas médias à mão, um caso com dados insuficientes e um empate. Abrir as referências dos resultados.
- [ ] Rever as notas de versão e decidir o local de alojamento caso se pretenda divulgar a app.

## 5. Segurança de publicação

- [x] Isolar os ficheiros de produção e verificar a CSP, os hashes SRI, os controlos HTTP e os relatórios técnicos em ambiente local.
- [x] Definir as verificações de CI, atualizações de dependências e o [procedimento de auditoria](SECURITY.md).
- [ ] Confirmar as regras de proteção do ramo, o WAF, os destinatários dos alertas e a variável `PRODUCTION_URL` no projeto alojado.
- [ ] Executar a verificação remota após publicação e anexar o relatório à revisão da edição.

## Modelo de tarefa

| Campo | A preencher |
| --- | --- |
| Identificador e requisito | Txx, Rxx |
| Objetivo | Mudança observável para o membro |
| Entradas | Documento, órgão, lista, data e versão |
| Dependências | Informação em falta ou tarefa anterior |
| Trabalho | Alteração de conteúdo, lógica ou interface |
| Evidência de conclusão | Teste executado, referência conferida e resultado observado |
| Estado | Pendente, em curso, bloqueada ou concluída |
