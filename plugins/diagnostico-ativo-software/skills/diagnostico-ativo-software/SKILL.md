---
name: diagnostico-ativo-software
description: Diagnóstico de um ativo de software (código + Data Request preenchido pelo fornecedor) para aquisições, avaliando a maturidade da solução e a compatibilidade com o ecossistema do adquirente. Gera 3 artefatos no design system BRQ — (1) relatório técnico completo em Word, base de evidência de tudo; (2) relatório executivo e de transição em Word, com a decisão (vale a pena?) e as fases para chegar ao destino; (3) apresentação narrativa em PowerPoint — respondendo a 5 perguntas (qualidade, conexão, absorção e esforço, esforço para alterar, vale a pena), com lentes do Gartner e esforço em níveis Baixo/Médio/Alto. Quando o DR falta ou está incompleto, entrega o modelo em branco, diz o mínimo necessário e prepara as perguntas de cobrança ao fornecedor. Use quando pedirem para avaliar, diagnosticar ou fazer due diligence técnica de um sistema, repositório ou produto de terceiros a ser comprado, incorporado ou absorvido, quando entregarem um Data Request (DR) para análise, ou quando pedirem o modelo de DR.
---

# Diagnóstico de ativo de software (v2.0)

Transforma um **Data Request preenchido** + **código-fonte** em três artefatos que respondem, com evidência, se vale a pena absorver o ativo, com quanto esforço e como fazer a transição:

1. **Relatório técnico** (.docx): o mais completo. Maturidade e compatibilidade, só na camada técnica, com todos os DRs. Sustenta os outros dois.
2. **Relatório executivo e de transição** (.docx): parte 1, a decisão; parte 2, as fases da transição.
3. **Apresentação** (.pptx): narrativa curta que passa pelos dois relatórios.

## Princípios (não negociáveis)

1. **Não preencha o Data Request.** Quem responde o DR é o fornecedor. A skill pode entregar o **modelo em branco** (`assets/modelo-data-request.xlsx`), dizer quais itens são o mínimo e redigir as perguntas de cobrança, mas nunca escreve respostas no lugar dele.
2. **Lacuna é lacuna.** Informação ausente, parcial ou inconsistente vira **lacuna sinalizada** no relatório ("Não informado no DR-XX"). Nunca invente número, prazo, volume ou fato.
3. **Cada afirmação tem origem.** Todo fato usado vem do DR (com o ID), de um arquivo do repositório (com o caminho), de análise própria (dizendo como foi medida) ou de premissa declarada. O técnico é a base: o executivo e a apresentação não trazem fato que não esteja nele.
4. **Responder perguntas, não listar dimensões.** Os relatórios são organizados pelas perguntas (e, na parte de transição, pelas fases), com a resposta direta primeiro e a evidência depois. O técnico responde às perguntas 1 a 4; "Vale a pena?" e a decisão ficam no executivo.
5. **Sem dinheiro e sem prazos.** Nenhum valor em R$/US$ e nenhuma data, calendário ou duração de projeto. Esforço só em níveis **Baixo / Médio / Alto**, com a escala definida em cada documento. Fases de transição são ordenadas por marcos de saída, nunca por datas.
6. **Só .docx e .pptx na entrega.** Nada de PDF, HTML ou arquivo de trabalho na pasta de entregáveis. Os PDFs de conferência ficam na pasta de trabalho.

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
   - **DR incompleto.** Liste o que falta **ordenado por impacto**: primeiro os Essenciais, depois os Recomendados, dizendo para cada um qual artefato e qual pergunta perdem confiança. Redija as **perguntas de segunda rodada** ao fornecedor (uma por item, objetivas, com o formato de resposta esperado) num arquivo de trabalho `cobranca-dr.md`, e pergunte ao usuário se segue com lacunas ou espera o retorno. Seguindo, as lacunas entram nos relatórios.
   - **DR completo.** Mostre em uma linha que está completo e siga.
2. **Varredura.** Leia a planilha inteira, todos os anexos e o código, seguindo `references/metodo.md` (o que medir no repositório e como). Em Windows, extraia arquivos zip para um caminho curto, porque caminhos longos quebram a extração.
3. **Base de fatos.** Registre num arquivo de trabalho (`fatos.md`, fora da entrega) cada fato com a origem: `DR-07`, `src/.../Program.cs:57`, `análise`, `premissa` ou `lacuna`. Confronte o DR com o código; quando divergirem, vale o código, e a divergência vira achado (ex.: DR diz 16 migrations, código tem 8).
4. **Respostas.** Responda às 5 perguntas com as réguas de `references/perguntas.md`: nota de qualidade, encaixe, componentes, frentes e níveis de esforço, lentes do Gartner, riscos e condições. Daí saem o as-is, o to-be e as fases da transição.
5. **Redação, nesta ordem.** Escreva numa pasta de trabalho, primeiro o técnico e depois os outros dois a partir dele: `tecnico.html`, `executivo-transicao.html`, `apresentacao.html` e os diagramas `*.svg.html`. Siga a estrutura de `references/entregaveis.md`, as classes de `references/componentes.md` e o exemplo completo em `assets/exemplo-px-operations/`. O exemplo é **só modelo de forma**: reescreva todo o conteúdo e, ao final, procure no HTML por termos do exemplo (px-operations, Blazor, Cloud Run, NPS, 437…) que não se apliquem ao ativo.
6. **Render.** Gere os entregáveis com o script. Ele precisa de Node.js (relatórios viram .docx com `scripts/render-docx.js` e a apresentação vira .pptx com `scripts/render-pptx.js`; as dependências são instaladas na primeira execução) e de Edge ou Chrome (capa e diagramas viram imagem no Word e os slides são medidos no navegador):
   - Windows: `powershell -File scripts/render.ps1 -WorkDir <trabalho> -OutDir <entrega> -Asset "<nome do ativo>"`
   - macOS/Linux: `bash scripts/render.sh <trabalho> <entrega> "<nome do ativo>"`
7. **Conferência.** O script grava na pasta de trabalho `conferencia-<nome>.pdf` para cada documento, impresso do mesmo HTML que gerou o .docx ou o .pptx: leia esses PDFs página por página. Se houver LibreOffice ou Office, abra também os .docx e o .pptx. Confirme que os arquivos existem e abrem (são zip com `word/document.xml` e `ppt/presentation.xml`). Corrija: páginas meio vazias (tire quebras forçadas), tabelas cortando cabeçalho, texto sobreposto nos diagramas, fato no executivo ou na apresentação que não esteja no técnico, termos herdados do exemplo, qualquer R$ ou prazo. Renderize de novo até ficar limpo.
8. **Entrega.** Entregue só os três arquivos (`1 - Relatorio tecnico - <ativo>.docx`, `2 - Relatorio executivo e de transicao - <ativo>.docx`, `3 - Apresentacao - <ativo>.pptx`) e um resumo em chat: veredito, as 5 respostas em uma linha cada, as fases da transição em uma linha e as lacunas que mais pesam. Se houve `cobranca-dr.md`, entregue também as perguntas de segunda rodada.

## Os artefatos em uma linha

- **1. Relatório técnico** (~20 páginas A4): para arquitetos, o mais completo. Parecer técnico de maturidade e compatibilidade, perguntas 1 a 4 com DR em toda linha, inventário, as-is e to-be completos (decisões, catálogo de integrações, requisitos, o que muda em cada componente), plano de absorção, segurança e LGPD, riscos técnicos, anexo com os 32 DRs.
- **2. Relatório executivo e de transição** (~20 páginas A4): parte 1, para quem decide: as 5 respostas em linguagem de negócio, vale a pena com as lentes do Gartner, riscos para o negócio e decisão com condições. Parte 2, para quem conduz: a transição em uma página, de onde para onde, estratégia, uma seção por fase com entregas e critérios de início e de saída, riscos da transição e o que falta.
- **3. Apresentação** (~12 slides 16:9, .pptx editável com anotações do apresentador): narrativa do ponto de partida à decisão, passando pelo técnico e pelo executivo e de transição.

## Arquivos da skill

- `references/regras.md`: as regras de escrita e de conteúdo calibradas.
- `references/data-request.md`: os 32 itens do DR, o que cada um revela, qual pergunta alimenta, o nível (Mínimo/Essencial/Recomendado) e como cobrar.
- `references/perguntas.md`: as 5 perguntas, as réguas de nota e nível, e as lentes do Gartner.
- `references/metodo.md`: como varrer o repositório e os anexos.
- `references/entregaveis.md`: estrutura seção a seção dos três artefatos.
- `references/componentes.md`: classes CSS disponíveis e trechos de HTML.
- `assets/modelo-data-request.xlsx`: modelo de DR em branco para enviar ao fornecedor.
- `assets/brq-report.css`, `assets/brq-slides.css`, `assets/logo-brq.svg`: design system.
- `assets/exemplo-px-operations/`: exemplo completo (cenário de teste com DR simulado): `tecnico.html`, `executivo-transicao.html`, `apresentacao.html` e os diagramas.
- `scripts/render.ps1`, `scripts/render.sh`: geram os entregáveis (.docx e .pptx) e os PDFs de conferência na pasta de trabalho.
- `scripts/render-docx.js`, `scripts/render-pptx.js`, `scripts/package.json`: conversores do HTML para Word e PowerPoint no visual BRQ.
