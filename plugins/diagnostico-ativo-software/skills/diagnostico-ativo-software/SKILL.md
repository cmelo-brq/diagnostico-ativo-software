---
name: diagnostico-ativo-software
description: Diagnóstico de um ativo de software (código + Data Request preenchido pelo fornecedor) para decidir se ele pode ser absorvido pelo ecossistema corporativo do adquirente. Gera 4 entregáveis no design system BRQ — parecer executivo, relatório técnico e relatório de transição (as-is, to-be e fases) em Word (.docx), e apresentação em PowerPoint (.pptx) e PDF — respondendo a 5 perguntas (qualidade, conexão, absorção e esforço, esforço para alterar, vale a pena), com lentes do Gartner e esforço em níveis Baixo/Médio/Alto. Quando o DR falta ou está incompleto, entrega o modelo em branco, diz o mínimo necessário e prepara as perguntas de cobrança ao fornecedor. Use quando pedirem para avaliar, diagnosticar ou fazer due diligence técnica de um sistema, repositório ou produto de terceiros a ser comprado, incorporado ou absorvido, quando entregarem um Data Request (DR) para análise, ou quando pedirem o modelo de DR.
---

# Diagnóstico de ativo de software (v1.2)

Transforma um **Data Request preenchido** + **código-fonte** em quatro entregáveis (três relatórios em Word e uma apresentação em PowerPoint e PDF) que respondem, com evidência, se vale a pena absorver o ativo, com quanto esforço e como fazer a transição.

## Princípios (não negociáveis)

1. **Não preencha o Data Request.** Quem responde o DR é o fornecedor. A skill pode entregar o **modelo em branco** (`assets/modelo-data-request.xlsx`), dizer quais itens são o mínimo e redigir as perguntas de cobrança, mas nunca escreve respostas no lugar dele.
2. **Lacuna é lacuna.** Informação ausente, parcial ou inconsistente vira **lacuna sinalizada** no relatório ("Não informado no DR-XX"). Nunca invente número, prazo, volume ou fato.
3. **Cada afirmação tem origem.** Todo fato usado nos relatórios vem do DR (com o ID), de um arquivo do repositório (com o caminho), de análise própria (dizendo como foi medida) ou de premissa declarada.
4. **Responder perguntas, não listar dimensões.** Cada relatório é organizado pelas 5 perguntas (ou, no de transição, pelas fases), com a resposta direta primeiro e a evidência depois.
5. **Sem dinheiro e sem prazos.** Nenhum valor em R$/US$ e nenhuma data, calendário ou duração de projeto. Esforço só em níveis **Baixo / Médio / Alto**, com a escala definida em cada documento. Fases de transição são ordenadas por marcos de saída, nunca por datas.
6. **Só os entregáveis finais na entrega.** Relatórios em `.docx`, apresentação em `.pptx` e `.pdf`. HTML é intermediário: fica numa pasta de trabalho, nunca na pasta de entregáveis.

Detalhes de cada regra: `references/regras.md`. Leia antes de escrever.

## Entradas

Peça e confirme antes de começar:

| Entrada | Obrigatória | Observação |
|---|---|---|
| Planilha do Data Request preenchida (xlsx/csv) | Sim | Modelo: `assets/modelo-data-request.xlsx`. Referência: `references/data-request.md` (32 itens, com nível Mínimo/Essencial/Recomendado) |
| Código-fonte com histórico Git (repositório, URL ou zip) | Sim | DR-01 |
| Anexos citados no DR (diagramas, contratos de API, relatórios de teste, pentest, Sonar, backlog etc.) | Sim, se o DR os citar | Leia todos; anexo citado e não entregue é lacuna |
| Ecossistema de destino e padrões obrigatórios (ADRs) do adquirente | Sim | DR-29. Sem ADRs, use premissas **declaradas como simuladas** e diga isso no relatório |
| Nome do ativo e data do diagnóstico | Sim | Usados na capa e no nome dos arquivos |

Nunca use o nome do cliente que aparecer no modelo de DR, a menos que o usuário peça. Não reproduza nomes de pessoas encontrados no código (listas de equipe, autores) nem e-mails.

## Fluxo

1. **Recepção e cobrança do DR.** Confira o que chegou contra `references/data-request.md` (seção "Mínimo, essencial e recomendado") e siga o caso:
   - **Sem DR.** Entregue `assets/modelo-data-request.xlsx`, explique em poucas linhas os dois itens **Mínimos** (código com histórico, DR-01, e padrões do adquirente, DR-29) e que quanto mais itens vierem, maior a confiança. **Pare aqui** até o DR chegar.
   - **DR sem algum item Mínimo.** Diga qual falta e por que o diagnóstico não começa sem ele. Pare.
   - **DR incompleto.** Liste o que falta **ordenado por impacto**: primeiro os Essenciais, depois os Recomendados, dizendo para cada um qual entregável e qual pergunta perdem confiança. Redija as **perguntas de segunda rodada** ao fornecedor (uma por item, objetivas, com o formato de resposta esperado) num arquivo de trabalho `cobranca-dr.md`, e pergunte ao usuário se segue com lacunas ou espera o retorno. Seguindo, as lacunas entram nos relatórios.
   - **DR completo.** Mostre em uma linha que está completo e siga.
2. **Varredura.** Leia a planilha inteira, todos os anexos e o código, seguindo `references/metodo.md` (o que medir no repositório e como). Em Windows, extraia arquivos zip para um caminho curto, porque caminhos longos quebram a extração.
3. **Base de fatos.** Registre num arquivo de trabalho (`fatos.md`, fora da entrega) cada fato com a origem: `DR-07`, `src/.../Program.cs:57`, `análise`, `premissa` ou `lacuna`. Confronte o DR com o código; quando divergirem, vale o código, e a divergência vira achado (ex.: DR diz 16 migrations, código tem 8).
4. **Respostas.** Responda às 5 perguntas com as réguas de `references/perguntas.md`: nota de qualidade, encaixe, componentes, frentes e níveis de esforço, lentes do Gartner, riscos e condições. Daí saem o as-is, o to-be e as fases da transição.
5. **Redação.** Escreva os quatro HTMLs numa pasta de trabalho (`executivo.html`, `tecnico.html`, `transicao.html`, `apresentacao.html` e os diagramas `*.svg.html`). Siga a estrutura de `references/entregaveis.md`, as classes de `references/componentes.md` e o exemplo completo em `assets/exemplo-px-operations/`. O exemplo é **só modelo de forma**: reescreva todo o conteúdo e, ao final, procure no HTML por termos do exemplo (px-operations, Blazor, Cloud Run, NPS, 437…) que não se apliquem ao ativo.
6. **Render.** Gere os entregáveis com o script. Ele precisa de Node.js (relatórios viram .docx com `scripts/render-docx.js` e a apresentação vira .pptx com `scripts/render-pptx.js`; as dependências são instaladas na primeira execução) e de Edge ou Chrome (capa e diagramas viram imagem no Word; a apresentação também vira PDF):
   - Windows: `powershell -File scripts/render.ps1 -WorkDir <trabalho> -OutDir <entrega> -Asset "<nome do ativo>"`
   - macOS/Linux: `bash scripts/render.sh <trabalho> <entrega> "<nome do ativo>"`
7. **Conferência.** Para cada relatório, o script grava na pasta de trabalho `conferencia-<nome>.pdf`, impresso do mesmo HTML que gerou o .docx: leia esses PDFs e a apresentação página por página. Se houver LibreOffice ou PowerPoint, converta também o .docx e o .pptx para PDF e confira. Confirme que os .docx e o .pptx existem e abrem (são zip com `word/document.xml` e `ppt/presentation.xml`). Corrija: páginas meio vazias (tire quebras forçadas), tabelas cortando cabeçalho, texto sobreposto nos diagramas, termos herdados do exemplo, qualquer R$ ou prazo. Renderize de novo até ficar limpo.
8. **Entrega.** Entregue só os cinco arquivos (`1 - Parecer executivo - <ativo>.docx`, `2 - Relatorio tecnico - <ativo>.docx`, `3 - Apresentacao - <ativo>.pptx`, `3 - Apresentacao - <ativo>.pdf`, `4 - Relatorio de transicao - <ativo>.docx`) e um resumo em chat: veredito, as 5 respostas em uma linha cada, as fases da transição em uma linha e as lacunas que mais pesam. Se houve `cobranca-dr.md`, entregue também as perguntas de segunda rodada.

## Os entregáveis em uma linha

- **Parecer executivo** (~10 páginas A4): linguagem de negócio, para quem decide. Veredito, 3 KPIs, as 5 respostas, o ativo em uma página, situação hoje, uma seção por pergunta com "O que isso significa para você", riscos, decisão com condições, o que falta para o parecer definitivo.
- **Relatório técnico** (~15–20 páginas A4): para arquitetos. Evidência com DR e arquivo, inventário, arquitetura atual e de destino, aderência a ADRs, componentes, plano de absorção com dependências, segurança e LGPD, anexo com os 32 DRs.
- **Apresentação** (10 slides 16:9, .pptx editável e .pdf): consolidado enxuto de tudo, para reunião.
- **Relatório de transição** (~15 páginas A4): para quem vai executar. As-is, to-be (com decisões e catálogo de integrações), o que muda componente a componente, estratégia e fases com entregas, critérios de início e de saída, risco e retorno, riscos e lacunas.

## Arquivos da skill

- `references/regras.md`: as regras de escrita e de conteúdo calibradas.
- `references/data-request.md`: os 32 itens do DR, o que cada um revela, qual pergunta alimenta, o nível (Mínimo/Essencial/Recomendado) e como cobrar.
- `references/perguntas.md`: as 5 perguntas, as réguas de nota e nível, e as lentes do Gartner.
- `references/metodo.md`: como varrer o repositório e os anexos.
- `references/entregaveis.md`: estrutura seção a seção dos quatro documentos.
- `references/componentes.md`: classes CSS disponíveis e trechos de HTML.
- `assets/modelo-data-request.xlsx`: modelo de DR em branco para enviar ao fornecedor.
- `assets/brq-report.css`, `assets/brq-slides.css`, `assets/logo-brq.svg`: design system.
- `assets/exemplo-px-operations/`: exemplo completo (cenário de teste com DR simulado), incluindo `transicao.html`.
- `scripts/render.ps1`, `scripts/render.sh`: geram os entregáveis (relatórios .docx, apresentação .pptx e .pdf, e PDFs de conferência).
- `scripts/render-docx.js`, `scripts/render-pptx.js`, `scripts/package.json`: conversores do HTML para Word e PowerPoint no visual BRQ.
