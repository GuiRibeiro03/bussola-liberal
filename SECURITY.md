# Bússola Liberal · Segurança e operação

O quiz é público e anónimo. As opiniões e as afinidades ficam na memória do separador. A única função de servidor recebe relatórios técnicos de violações da política de conteúdo. O navegador pode incluir URLs nestes relatórios. A função descarta esses campos e nunca guarda o corpo original. A infraestrutura de alojamento pode manter os seus próprios registos de pedidos.

## Publicar na Vercel

1. Usar a raiz deste repositório, Node.js 24 e a configuração estática [vercel.json](vercel.json). Remover eventuais substituições manuais incompatíveis no projeto. A instalação corre `npm ci --include=dev --ignore-scripts`. O comando `npm run build:vercel` testa a aplicação, cria `.site/` e rejeita uma saída inesperada ou uma falha de integridade.
2. Confirmar que a Vercel publica só `.site/` como conteúdo estático e reconhece [api/csp-report.js](api/csp-report.js) como função Node. A pasta `dist/` contém materiais locais, incluindo simulações. A regra de fallback exclui ficheiros, recursos e API. A navegação do quiz usa `#ce` e `#cn`.
3. Usar o domínio canónico HTTPS. Desligar injeções de terceiros, incluindo barras de pré-visualização que alterem o HTML final. Validar numa versão de pré-produção pública sem dados reais. Manter as pré-visualizações privadas protegidas quando necessário. O verificador não envia credenciais.
4. Definir a variável **não secreta** `PRODUCTION_URL` no GitHub com a origem HTTPS completa, sem caminho, parâmetros, fragmento ou credenciais. O monitor agendado precisa desta variável. Confirmar quem recebe as notificações de falha do GitHub e os alertas na Vercel.
5. Executar a verificação remota após publicação. Se o domínio ainda servir a versão anterior, repetir depois da alteração de tráfego. Uma aprovação local não comprova a configuração do CDN.

[Configuração estática da Vercel](https://vercel.com/docs/project-configuration/vercel-json) · [Funções Node.js](https://vercel.com/docs/functions/runtimes/node-js)

## Verificação

Na raiz do projeto, usar Node.js 24. O último comando destina-se exclusivamente a uma origem própria ou autorizada. Substituir o domínio de exemplo.

```sh
npm ci --include=dev --ignore-scripts
npm run check
npm audit --audit-level=moderate
npm run security
npm run security:live -- https://quiz.example.org
```

| Comando | Resultado |
| --- | --- |
| `npm run check` | Reconstrói os HTML locais, executa os testes e verifica o pacote de produção. Escreve `reports/security-files.json`. |
| `npm run preview` | Serve a versão de produção em loopback, por omissão na porta 5174. Simula as regras do projeto sem reproduzir TLS nem a infraestrutura Vercel. |
| `npm run security` | Cria e encerra um servidor local temporário, testa respostas HTTP e grava `reports/security-local.json`. |
| `npm run security:live -- https://quiz.example.org` | Testa HTTP, HTTPS, certificado, cabeçalhos, cookies, HTML, SRI, recursos e a resposta GET da função. Grava `reports/security-live.json`. |

Os relatórios indicam verificações, falhas, recomendações e exclusões. O código de saída é 1 quando há problemas ou a verificação fica incompleta, 2 se faltar o argumento da ferramenta. O modo remoto usa GET sem seguir redirecionamentos, scripts ou links editoriais. Só pede recursos do próprio pacote identificados pelo formato dos nomes e não envia opiniões nem relatórios fictícios. O verificador foi feito para o HTML gerado por este projeto. Não substitui uma auditoria independente, um analisador geral de HTML ou uma enumeração de todos os protocolos TLS oferecidos.

## Cabeçalhos e fronteiras de confiança

| Controlo | Configuração e razão |
| --- | --- |
| Content-Security-Policy | `default-src 'none'` fecha os tipos de recursos por omissão. JavaScript, CSS, imagens e fontes têm apenas `'self'`. Os atributos de script e estilo ficam bloqueados. O pacote publicado não usa código inline, avaliação dinâmica, CDN externo, nonce estático ou exceção genérica. |
| Restrições da CSP | `connect-src 'none'` impede pedidos de dados iniciados pelo cliente. `form-action 'none'` bloqueia envios nativos. `base-uri`, `object-src`, `worker-src`, `manifest-src` e `frame-src` ficam em `'none'`. `upgrade-insecure-requests` pede a atualização de recursos HTTP. |
| Framing | `frame-ancestors 'none'` impede a inclusão do quiz até pela mesma origem. `X-Frame-Options: DENY` é o equivalente para clientes antigos. Assim se reduz o risco de clickjacking. |
| Reporting-Endpoints | `csp="/api/csp-report"` resolve na própria origem. `report-to csp` ativa o mecanismo moderno e `report-uri /api/csp-report` cobre clientes anteriores. Não se pedem excertos de código. |
| Strict-Transport-Security | `max-age=63072000` mantém HTTPS durante dois anos depois da primeira resposta segura. O valor evita encurtar o prazo normal na Vercel. |
| X-Content-Type-Options | `nosniff` exige tipos MIME adequados para scripts e estilos. |
| Referrer-Policy | `no-referrer` omite o endereço de origem ao abrir fontes externas. Os links HTTPS incluem ainda `noopener noreferrer`. |
| Permissions-Policy | As listas vazias desligam câmara, microfone, localização, pagamentos, partilha de ecrã, sensores e outras funcionalidades desnecessárias. A lista exata está em `vercel.json`. |
| CORP, COOP e COEP | `Cross-Origin-Resource-Policy: same-origin` limita a inclusão dos recursos. `Cross-Origin-Opener-Policy: same-origin` isola janelas externas. `Cross-Origin-Embedder-Policy: require-corp` exige autorização para recursos externos incorporados. |
| CORS | Não há consumidores externos da API. Não se concede acesso com `Access-Control-Allow-Origin` ou credenciais. CORS limita leituras no navegador e não autentica pedidos. |
| DNS e cache | `X-DNS-Prefetch-Control: off` limita a resolução antecipada. HTML com `max-age=0, must-revalidate`, recursos versionados com um ano e `immutable`, respostas da função com `no-store`. |

[Guia de cabeçalhos OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) · [CSP no MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) · [Reporting API no W3C](https://www.w3.org/TR/reporting-1/)

## HTTPS, certificados e pré-carregamento

A [Vercel termina TLS e redireciona HTTP para HTTPS](https://vercel.com/docs/cdn-security/encryption). Não acrescentar uma regra que redirecione HTTPS para si mesmo. O fornecedor gere TLS 1.2 e 1.3, cifras e [certificados automáticos](https://vercel.com/docs/domains/working-with-ssl). Nos domínios próprios, confirmar o DNS, os registos CAA e a emissão após alterações. O monitor exige um salto direto para a mesma origem segura, verifica a cadeia e o nome do certificado, a cifra negociada e uma validade restante superior a 14 dias. Encaminhar falhas de renovação para o responsável pelo domínio.

Não ativar automaticamente `includeSubDomains` ou `preload` num domínio próprio. Primeiro inventariar todos os subdomínios presentes e futuros, confirmar que podem funcionar exclusivamente por HTTPS e testar a reversão. Com aprovação do responsável, a opção é `max-age=63072000; includeSubDomains; preload` no domínio raiz, seguida da verificação e submissão em [hstspreload.org](https://hstspreload.org/). A diretiva por si só não submete o domínio. A reversão da lista pode ser lenta. A Vercel já gere o pré-carregamento de `.vercel.app`.

## Integridade, desempenho e segredos

- [O empacotador](scripts/production.mjs) gera nomes por conteúdo e calcula SHA-384 sobre os bytes finais do JS e CSS. O HTML usa `integrity`, `crossorigin="anonymous"` e `defer` no script. Cada compilação atualiza os valores e [o verificador](scripts/verify.mjs) volta a calculá-los. Nunca corrigir um erro removendo SRI. Repor a última versão íntegra se o CDN alterar os bytes.
- O CSS carrega a fonte local com `font-display: swap` e alternativas do sistema. As ilustrações decorativas são fundos CSS dos ecrãs correspondentes. A aplicação só cria o ecrã e os diálogos necessários. Os textos continuam disponíveis se uma imagem falhar. Se o script não arrancar, a página apresenta uma instrução de recuperação sem executar uma cópia não verificada.
- Os ficheiros autónomos `dist/index.html` e `dist/exemplo.html` usam hashes CSP dos blocos integrados e permitem imagens e fontes incorporadas. Não têm recolha de relatórios. A galeria de design é local e não faz parte da publicação.
- Antes de usar um terceiro, preferir uma cópia local licenciada, fixar versão, rever responsável e política de dados e validar a origem. Se um recurso remoto se tornar indispensável, exigir HTTPS, URL imutável, [SRI](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity), CORS anónimo permitido pelo fornecedor, compatibilidade COEP e uma exceção CSP específica. Rever também o verificador. Nunca carregar uma alternativa sem validação.
- Não existem chaves de cliente, SDK de análise ou serviços privados. Manter `.env.local` e credenciais fora do Git e da publicação. Usar valores distintos em desenvolvimento, pré-visualização e produção. Só uma função de servidor deve ler segredos de execução. Nunca os incluir em substituições do esbuild, URLs, ficheiros estáticos, registos ou artefactos de CI. A procura de padrões no pacote é uma verificação parcial. Ativar deteção de segredos e proteção de push no fornecedor do repositório quando disponíveis.
- Qualquer integração privada futura deve usar uma função por operação com origem e método fixos, validação de dados, autorização quando aplicável, limites de tempo, tamanho e frequência e devolução apenas dos campos necessários. Não aceitar um URL arbitrário do cliente. Rodar chaves comprometidas imediatamente.

## Dados pessoais, formulários e identidades

Não há contas, sessões autenticadas, JWT, cookies da aplicação, armazenamento persistente, carregamentos de ficheiros nem formulários submetidos ao servidor. O modelo público dispensa o tratamento de palavras-passe e dados de inscrição. Manter esta propriedade como critério de aceitação. Rever o consentimento **antes** de acrescentar armazenamento opcional ou análise de utilização. Auditar também cookies da plataforma em produção. Não introduzir um identificador apenas para assinalar consentimento.

O formulário aceita apenas as cinco escolhas exatas. Passar é uma ação própria. O fragmento do URL seleciona apenas um órgão conhecido. A revisão valida o índice da pergunta. A compilação rejeita HTML nas fontes editoriais e URLs de recursos inseguros. Manter as interpolações de HTML limitadas a dados locais revistos e usar `textContent` para qualquer futuro texto não confiável.

Se o modelo de acesso mudar, exigir nova revisão com as orientações da OWASP sobre [gestão de sessões](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) e [proteção CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html). Estes requisitos futuros não estão ativos no quiz.

- Preferir um fornecedor de identidade com MFA e autorização no servidor por função e recurso, negando o acesso por omissão. Usar recuperação com resposta uniforme, token descartável de curta duração e revogação das sessões anteriores. Limitar tentativas por conta e origem.
- Preferir um identificador opaco, rotativo, em cookie `__Host-session` com `Secure`, `HttpOnly`, `SameSite=Lax` ou `Strict`, `Path=/` e sem `Domain`. Limitar inatividade e duração total no servidor, regenerar no início de sessão e na elevação de privilégios e invalidar ao sair. Não guardar tokens em armazenamento do navegador. Para JWT, verificar assinatura com biblioteca mantida, algoritmo permitido, emissor, destinatário, expiração e revogação.
- Para qualquer operação autenticada que altere dados, validar origem e token CSRF por sessão no servidor, limitar métodos e tamanho e nunca alterar estado por GET. O coletor atual não tem autoridade de utilizador, recusa tipos de formulário e não modifica dados do visitante.

## Monitorização e resposta

[O coletor](api/csp-report.js) aceita apenas POST de `application/csp-report` ou `application/reports+json`. Limites de 16 KiB, dez eventos por pedido, 30 pedidos por endereço e 600 por instância por janela de 60 segundos. A função conta identificadores efémeros derivados do [endereço fornecido pela Vercel](https://vercel.com/docs/headers/request-headers). Estes contadores perdem-se em arranques a frio e não são partilhados. Configurar no [WAF da Vercel](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) uma regra adicional para POST em `/api/csp-report`, por IP, começando por 30 pedidos por minuto com resposta 429. Rever o impacto de redes partilhadas.

A função só escreve contagens por diretiva aprovada em `csp.violation`. Ao décimo pedido válido numa janela por instância, emite `csp.alert` no nível de erro. Os relatórios podem ser falsos ou incompletos. Configurar na monitorização do projeto o destino aprovado para alertas de `csp.alert`, falhas 5xx e picos de 429. Não reencaminhar corpos, parâmetros ou identificadores. Restringir o acesso aos registos e escolher a menor retenção útil. Auditar alterações administrativas, permissões e publicações, sem criar um histórico político dos visitantes.

1. Em caso de alerta, confirmar hora UTC, versão, domínio, estado de TLS, diretiva e volume. Cruzar com alterações de código e do CDN. Não recolher respostas nem reproduzir conteúdos dos relatórios.
2. Se houver exposição de segredos ou alteração de recursos, suspender promoções, revogar chaves, reverter a publicação para uma versão verificada e limitar tráfego abusivo no perímetro. Preservar apenas evidência técnica necessária e avaliar obrigações de comunicação com o responsável por privacidade.
3. Corrigir em revisão independente, acrescentar um teste de regressão, repetir as verificações locais e remotas e acompanhar os alertas durante 24 horas. Registar causa, decisão, responsável e data de resolução.

## Calendário, aceitação e auditoria manual

[GitHub Actions](.github/workflows/security.yml) executa verificações em pedidos de integração, alterações em `main`, por acionamento manual e diariamente às 06h17 UTC. Os relatórios JSON são conservados 14 dias. [Dependabot](.github/dependabot.yml) verifica npm e as ações semanalmente. As ações estão fixadas por commit, sem credenciais persistentes de checkout. A tarefa normal tem apenas leitura. Para [CodeQL avançado](https://docs.github.com/en/code-security/reference/code-scanning/workflow-configuration-options), confirmar elegibilidade e ausência de configuração duplicada e definir `ENABLE_CODEQL=true`. Só essa tarefa precisa de escrever eventos de segurança.

| Momento | Controlo e critério |
| --- | --- |
| Cada alteração | Exigir `verify` no ramo protegido antes de promover. Rever alterações a CSP, dependências, código cliente, permissões e CI. Bloquear testes falhados, hashes incorretos, segredos ou vulnerabilidades npm de gravidade moderada ou superior. |
| Cada publicação | Confirmar a origem canónica, certificado, cabeçalhos finais, ausência de cookies, MIME e cache. Confirmar que os exemplos e ficheiros privados ficam fora da publicação. Validar os dois quizzes, revisão, salto, modo manual, cores, fontes e reposição após recarregar. A consola deve ficar sem violações CSP e nenhum pedido deve conter respostas. |
| Diariamente | Rever falhas e avisos do fluxo e a validade do certificado. A ausência de `PRODUCTION_URL` deixa a verificação remota por executar. Um relatório local não dispensa este passo. |
| Semanalmente | Rever avisos e dependências transitivas. Testar atualizações numa versão isolada e rever o lockfile antes de integrar. |
| Mensalmente e após alterações de acesso | Verificar MFA, colaboradores, convidados, tokens, integrações, domínios, destinatários de alertas, retenção, proteção do ramo e permissões da Vercel e do GitHub. Retirar acessos obsoletos. |
| Trimestralmente | Simular reversão e rotação de chaves. Rever o endpoint com pedidos sintéticos válidos, inválidos, excessivos e de outra origem. Confirmar 204, 400, 403, 405, 413, 415 e 429 e ausência de dados pessoais nos registos de aplicação. |

Abrir registo privado para cada problema com gravidade, evidência expurgada, responsável e prazo. Conter imediatamente incidentes ativos, corrigir problemas críticos em 24 horas, elevados em sete dias, moderados em 30 dias e rever os restantes na manutenção mensal. Qualquer exceção deve ter justificação, responsável e data de expiração.
