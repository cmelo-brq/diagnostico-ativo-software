# Estrutura dos entregáveis

São três artefatos, nesta ordem e com esta hierarquia:

1. **Relatório técnico**: o mais completo. Maturidade e compatibilidade, só na camada técnica, com todos os DRs. É a base de evidência dos outros dois.
2. **Relatório executivo e de transição**: um documento só, em duas partes complementares. A decisão (vale a pena?) e o caminho (as fases).
3. **Apresentação**: narrativa curta que passa pelos dois relatórios, para reunião.

O que um documento afirma, o técnico sustenta. O executivo e a apresentação não trazem fato que não esteja no técnico.

O exemplo completo de cada documento está em `assets/exemplo-px-operations/`. Use-o como modelo de forma e reescreva todo o conteúdo. Seções marcadas *(no-num)* usam `h2.no-num`; as outras são numeradas automaticamente (01, 02…).

## 1. Relatório técnico (`tecnico.html`, A4, ~20 páginas)

Público: arquitetos e engenharia. Toda linha de achado tem a coluna DR. Responde às perguntas 1 a 4 em profundidade técnica. **Não** responde "Vale a pena?" nem traz a decisão de investir: isso fica no relatório executivo e de transição.

1. **Capa** (doc-type "Relatório técnico"; base "N data requests · maturidade e compatibilidade") e **Parecer técnico** (`.verdict`, label "Parecer técnico · maturidade e compatibilidade"): maturidade, compatibilidade e esforço técnico em um parágrafo, dizendo que o documento cobre só a camada técnica.
2. **3 KPIs**: Maturidade (x de 5), Compatibilidade (pontos de encaixe, x de y), Esforço técnico (nível, nº de componentes e de entregas).
3. **Maturidade e compatibilidade em uma página** *(no-num)*: pergunta (1 a 4) × resposta técnica × resultado × DRs, e uma nota dizendo que "Vale a pena?" está no relatório executivo e de transição.
4. **Inventário do ativo** *(no-num, página nova)*:
   - Estrutura da solução: projetos com papel, arquivos e linhas; totais de produção e de testes; proporção teste/produção.
   - Arquitetura atual (as-is): diagrama SVG (`<!--DIAGRAM:diagrama-atual.svg.html-->`).
   - Superfície da API: recursos, operações, quantidade, acesso (anônimo ou autenticado).
   - Modelo de dados: agregado/tabela × dados pessoais; lista das migrations.
   - Dependências de terceiros: pacote, versão, licença, situação.
5. **01 Qualidade (maturidade)**: tabela dos 8 aspectos com achado técnico, avaliação e DR; testes por camada; desvios conhecidos (se o fornecedor os declarar).
6. **02 Conexão (compatibilidade)**: tabela ponto × situação × ação × DR; fluxo de autenticação (lista numerada); aderência às ADRs (ADR × decisão × hoje × observação, marcada como simulada se for o caso, com resultado resumido).
7. **03 Absorção**, onde fica o **to-be completo**:
   - tabela de componentes (hoje × destino × dificuldade × DR);
   - arquitetura de destino (diagrama SVG);
   - **decisões do to-be** em formato ADR curto (camada × decisão × ADR × base: DR-29, premissa ou exceção);
   - **catálogo de integrações do to-be** (integração × sentido × padrão e dados × autenticação × situação × fase);
   - **requisitos que o to-be atende** (DR-28), com o que é simulado marcado;
   - **do as-is ao to-be: o que muda**: componente × as-is × to-be × mudança (Manter / Reconfigurar / Construir / Aposentar) × fase, com a contagem por tipo no texto;
   - plano de absorção (# × frente × entrega × depende de × esforço, com total) e escala.
8. **Segurança em detalhe** *(no-num)*: controles existentes (avaliação); lacunas a fechar (severidade × lacuna × recomendação × DR); dados pessoais (dado × onde × titular × pendência).
9. **04 Alterar**: facilita e dificulta com DR; pontos quentes (arquivo × linhas × por que importa).
10. **Riscos técnicos** *(no-num)*: risco × probabilidade × impacto × mitigação. Riscos de negócio (agenda do fornecedor, contrato) ficam no executivo.
11. **Anexo: achados por data request** *(no-num, página nova)*: os 32 DRs, cada um com item, o que foi recebido, implicação e origem; depois **Limitações** (o que não foi feito, premissas, mock).

## 2. Relatório executivo e de transição (`executivo-transicao.html`, A4, ~20 páginas)

Público: quem decide a compra e quem vai conduzir a absorção. Linguagem de negócio (ver `regras.md`). Duas partes no mesmo documento: a primeira decide, a segunda mostra o caminho. Os detalhes técnicos não se repetem aqui: o texto remete ao relatório técnico.

1. **Capa** (doc-type "Relatório executivo e de transição"; base "N data requests · decisão e caminho") e **Parecer** (`.verdict`): veredito em uma frase, um parágrafo de por quê (incluindo as fases da transição em uma frase) e uma linha explicando as duas partes.
2. **3 KPIs**: Qualidade (x de 5), Esforço para absorver (nível), Transição (nº de fases e de entregas).

**Parte 1 · A decisão** *(h2 no-num)*

3. **As respostas** (h3, `.qa`): as 5 perguntas, cada uma com resposta de 2–3 linhas e chip.
4. **O ativo em uma página** *(no-num, página nova)*: o que o sistema faz; tabela de módulos (para que serve, quem usa); "Em números" com 6 KPIs.
5. **Situação hoje** *(no-num)*: tabela aspecto × hoje × o que isso significa.
6. **01 a 04**, uma seção por pergunta, em linguagem de negócio: resposta; tabela simples; callout "O que isso significa para você".
7. **05 Vale a pena?**: resposta; tabela de opções (absorver e adaptar, manter, reescrever: esforço, vantagens, desvantagens); "Depois de absorvido"; "Na visão do Gartner" com um parágrafo simples e a tabela de lentes (TIME, Pace-Layered, modernização, requisitos).
8. **Riscos para o negócio** *(no-num)*: tabela risco × chance × impacto × o que fazer.
9. **Decisão recomendada** *(no-num)*: frase e tabela condição × quando × quem conduz (sugestão).

**Parte 2 · A transição** *(h2 no-num, página nova)*

10. Resposta em uma frase (ex.: "Cinco fases, do ambiente atual ao ecossistema do adquirente, sem big bang") com chip de esforço e um parágrafo de contexto.
11. **A transição em uma página** (h3): tabela fase × objetivo × entregas × marco de saída × esforço, linha `tr.total` e a escala de esforço logo abaixo.
12. **De onde para onde** *(no-num)*: diagrama de destino e tabela curta tema × hoje × depois da transição (onde roda, dados, acesso, publicação, outros sistemas, linguagem). Diga que o as-is e o to-be completos estão no relatório técnico.
13. **Estratégia de transição** *(no-num)*: diagrama das fases (linha do tempo **sem datas**, com trilhas "onde roda a produção" e o ponto de virada); princípios; tabela "Onde cada coisa roda em cada fase".
14. **Uma seção por fase** *(no-num, "Fase N · Nome"; a primeira em página nova)*: objetivo em uma frase; tabela de entregas (nº, entrega, dono por papel, esforço, DR de origem); `.two-col` com "Para começar" e "Para terminar" em `ul.check` (critérios verificáveis); `.callout` "Risco e retorno". A fase de virada traz um **roteiro passo a passo** (`ol`).
15. **Riscos da transição** *(no-num)*: risco × fase × chance × impacto × como tratar.
16. **O que falta para a versão definitiva** *(no-num)*: um só quadro para os dois lados (decisão e plano): item × por que importa × origem (DR, simulado, não informado).
17. Callout **Como ler este relatório**: escala da nota, níveis sem dinheiro nem prazos, fases sem datas de propósito, origem dos DRs, e que as entregas são as do plano de absorção do técnico.

As entregas das fases são as mesmas do plano de absorção do técnico, com a mesma numeração. Esforço total da transição pela mesma regra do técnico: todas as fases Baixo → Baixo; no máximo uma Alto e o resto até Médio → Médio; duas ou mais Alto → Alto.

## 3. Apresentação (`apresentacao.html`, 16:9, ~12 slides, .pptx)

Narrativa, não relatório: conta a história do ativo em um arco, com pouco texto por slide e o título de cada slide sendo a conclusão. Passa pelo técnico e pelo executivo e de transição, sem trazer nada que não esteja neles. Cada `section.slide` leva `data-notes="..."` com o que o apresentador deve dizer; vira anotação do apresentador no PowerPoint.

1. **Capa** escura: ativo, subtítulo de história ("O que compramos, o que encontramos e como trazer para casa"), data, base e destino.
2. **O ponto de partida**: 3 KPIs (o que é, onde está hoje, para onde vai).
3. **A resposta curta**: veredito grande, lead e 3 KPIs (maturidade, esforço, transição).
4. **O que encontramos · maturidade**: `.cols` "O que está bom" / "O que preocupa", incluindo o esforço para alterar.
5. **O que encontramos · compatibilidade**: `.fit` com os pontos de encaixe.
6. **Do as-is ao to-be**: 3 KPIs com a contagem Manter / Reconfigurar / Construir e exemplos.
7. **O esforço**: `.bars` com as frentes (largura 33% / 66% / 100% para Baixo / Médio / Alto), linha total e legenda.
8. **Vale a pena?**: barras absorver × reescrever e `table.mini` com as lentes do Gartner.
9. **O caminho**: `.cards` com as fases (número, nome, objetivo curto, chip de esforço).
10. **Como mudar com segurança**: princípios e `table.mini` "onde roda a produção" por fase.
11. **A decisão**: riscos e condições (`ol.steps`).
12. **Próximos passos** (escuro): barra `.stack` com a origem dos DRs e o que falta, apontando para os dois relatórios.

O HTML vira `.pptx` editável (`render-pptx.js`: textos em Arial como caixas de texto, formas nativas, logo e diagramas como imagem). Por isso, nos slides, use só as classes de `brq-slides.css`; estilo inline novo, gradientes, transformações e pseudo-elementos próprios não passam para o PowerPoint.

## Diagramas

SVG inline, `viewBox="0 0 760 500"`, fonte Inter. Estilo:
- caixa: `fill #fff`, `stroke #b8b8b8`, `rx 8`;
- serviço principal ou cluster: `fill #f2eafa`, `stroke #7f2ec9`;
- ausente ou a construir: tracejado laranja `#ee7c38`;
- setas cinza `#8d8d8d` com marcador; títulos `#121212` peso 600; subtítulos `#626262` 11,5 px;
- legenda no rodapé do SVG e `figcaption` explicando a origem (reconstruído do código, ou proposta com premissas).

O diagrama das fases (`diagrama-fases.svg.html`) usa a mesma paleta, uma caixa por fase e trilhas horizontais mostrando onde roda a produção, sem datas.

Mantenha rótulos longe das setas e dos títulos de grupo, e confira no PDF de conferência se nada se sobrepõe.
