# Estrutura dos entregáveis

O exemplo completo de cada documento está em `assets/exemplo-px-operations/`. Use-o como modelo de forma e reescreva todo o conteúdo. Seções marcadas *(no-num)* usam `h2.no-num`; as outras são numeradas automaticamente (01, 02…).

## 1. Parecer executivo (`executivo.html`, A4, ~10 páginas)

Público: quem decide a compra. Linguagem de negócio (ver `regras.md`).

1. **Capa**: "Diagnóstico de ativo de software", nome do ativo, "Parecer executivo"; data, base ("32 data requests" + "cenário de teste" se houver mock), destino.
2. **Parecer** (`.verdict`): veredito em uma frase e um parágrafo de por quê.
3. **3 KPIs**: Qualidade (x de 5), Esforço para absorver (nível), Encaixe na arquitetura (x de y).
4. **As respostas** *(no-num)* (`.qa`): as 5 perguntas, cada uma com resposta de 2–3 linhas e chip.
5. **O ativo em uma página** *(no-num, começa em página nova)*: o que o sistema faz; tabela de módulos (para que serve, quem usa); "Em números" com 6 KPIs (usuários, dados, autoria, tamanho, testes, sistemas conectados).
6. **Situação hoje** *(no-num)*: tabela aspecto × hoje × o que isso significa (onde roda, ambientes, publicação, monitoração, incidentes, nível de serviço, segurança, equipe, licenças).
7. **01 Qualidade**: resposta; parágrafo; tabela dos 8 aspectos (avaliação + por quê, sem siglas); callout "O que isso significa para você".
8. **02 Conexão**: resposta; tabela de pontos de encaixe; "O que precisa ser feito para conectar" (lista numerada); callout.
9. **03 Absorção**: resposta; tabela de frentes com nível e linha total; "O que entra em cada frente" (`.two-col`); "Ordem recomendada" (lista numerada, sem datas); escala de esforço em `.small.muted`.
10. **04 Alterar**: resposta; contexto; tabela tipo de mudança × esforço × por quê; "O que facilita" e "O que dificulta" (`.two-col`).
11. **05 Vale a pena**: resposta; tabela de opções (esforço, vantagens, desvantagens); "Depois de absorvido"; "Na visão do Gartner" (um parágrafo com TIME, Pace-Layered e modernização).
12. **Riscos para o negócio** *(no-num)*: tabela risco × chance × impacto × o que fazer.
13. **Decisão recomendada** *(no-num)*: frase e tabela condição × quando × quem conduz (sugestão).
14. **O que falta para o parecer definitivo** *(no-num)*: lacunas e premissas que mais pesam.
15. Callout **Como ler este parecer**: escala da nota, níveis sem dinheiro nem prazos, origem dos dados (quantos DRs vieram de cada origem).

## 2. Relatório técnico (`tecnico.html`, A4, ~15–20 páginas)

Público: arquitetos e engenharia. Toda linha de achado tem a coluna DR.

1. **Capa** e **Veredito técnico** (`.verdict`).
2. **Respostas e evidências** *(no-num)*: pergunta × resposta técnica × resultado × DRs.
3. **Inventário do ativo** *(no-num, página nova)*:
   - Estrutura da solução: projetos com papel, arquivos e linhas; totais de produção e de testes; proporção teste/produção.
   - Arquitetura atual: diagrama SVG (`<!--DIAGRAM:diagrama-atual.svg.html-->`).
   - Superfície da API: recursos, operações, quantidade, acesso (anônimo ou autenticado).
   - Modelo de dados: agregado/tabela × dados pessoais; lista das migrations.
   - Dependências de terceiros: pacote, versão, licença, situação.
4. **01 Qualidade**: tabela dos 8 aspectos com achado técnico, avaliação e DR; testes por camada; desvios conhecidos (se o fornecedor os declarar).
5. **02 Conexão**: tabela ponto × situação × ação × DR; fluxo de autenticação (lista numerada); aderência às ADRs (ADR × decisão × hoje × observação, marcada como simulada se for o caso, com resultado resumido).
6. **03 Absorção**: tabela de componentes (hoje × destino × dificuldade × DR); arquitetura de destino (diagrama SVG); plano de absorção (# × frente × entrega × depende de × esforço, com total); escala.
7. **Segurança em detalhe** *(no-num)*: controles existentes (avaliação); lacunas a fechar (severidade × lacuna × recomendação × DR); dados pessoais (dado × onde × titular × pendência).
8. **04 Alterar**: facilita e dificulta com DR; pontos quentes (arquivo × linhas × por que importa).
9. **05 Vale a pena**: tabela de lentes (TIME, Pace-Layered, modernização, requisitos não funcionais).
10. **Riscos** (h3): risco × probabilidade × impacto × mitigação.
11. **Anexo: achados por data request** *(no-num, página nova)*: os 32 DRs, cada um com item, o que foi recebido, implicação e origem; depois **Limitações** (o que não foi feito, premissas, mock).

## 3. Apresentação (`apresentacao.html`, 16:9, 10 slides)

Use `brq-slides.css`. Título de cada slide = conclusão.

1. Capa escura: ativo, subtítulo com as perguntas, data, base e destino.
2. Parecer: veredito grande, lead e 3 KPIs.
3. Cinco perguntas, cinco respostas (`.cards`).
4. Qualidade: nota e `.cols` "O que está bom" / "O que preocupa".
5. Conexão: `.fit` com os pontos de encaixe.
6. Absorção: `.bars` com as frentes (largura 33% / 66% / 100% para Baixo / Médio / Alto), linha total e legenda da escala.
7. Alterar: resposta e `.cols` facilita/dificulta.
8. Vale a pena: barras absorver × reescrever e tabela "depois de absorvido".
9. Decisão: riscos e condições.
10. Base do diagnóstico (escuro): barra `.stack` com a origem dos DRs e o que falta para a versão definitiva.

O mesmo HTML vira `.pptx` editável (`render-pptx.js`: textos em Arial como caixas de texto, formas nativas, logo e diagramas como imagem) e `.pdf`. Por isso, nos slides, use só as classes de `brq-slides.css`; estilo inline novo, gradientes, transformações e pseudo-elementos próprios não passam para o PowerPoint.

## 4. Relatório de transição (`transicao.html`, A4, ~15 páginas)

Para quem vai executar a absorção. Parte do diagnóstico (as-is do técnico, frentes de esforço, condições) e responde **como** sair do estado atual para o de destino. Fases são ordenadas por marco de saída, nunca por data.

1. **Capa** com doc-type "Relatório de transição" e base ("N data requests · as-is, to-be e fases").
2. **Veredito** em uma frase (ex.: "Cinco fases, do ambiente atual ao ecossistema do adquirente, sem big bang") e **KPIs**: número de fases, número de entregas, esforço total.
3. **A transição em uma página** (`h2.no-num`): tabela fase × objetivo × entregas × marco de saída × esforço, linha `tr.total` e a escala de esforço logo abaixo.
4. **01 Ponto de partida (as-is):** diagrama atual; tabela de componentes de hoje com origem (DR ou arquivo); integrações de hoje (incluindo as que não usam API, DR-27); números de partida (volume, ambientes).
5. **02 Ponto de chegada (to-be):** diagrama de destino; **decisões do to-be** em formato ADR curto (decisão, base: premissa, DR-29 ou exceção); **catálogo de integrações do to-be** (o que vira API, evento ou permanece); requisitos não funcionais que o to-be atende (DR-28) ou lacuna.
6. **03 Do as-is ao to-be: o que muda:** tabela componente a componente com ação (Manter / Reconfigurar / Construir / Aposentar) e esforço; um contador por ação no texto.
7. **04 Estratégia de transição:** diagrama das fases (linha do tempo **sem datas**, com trilhas "onde roda produção" e o ponto de virada); princípios (sem big bang, retorno possível em cada fase, dados validados antes da virada etc.); tabela "Onde cada coisa roda em cada fase".
8. **Uma seção por fase** (`h2.no-num`, "Fase N · Nome"): objetivo em uma frase; tabela de entregas (nº, entrega, dono por papel, esforço, DR de origem); `.two-col` com "Para começar" e "Para terminar" em `ul.check` (critérios de entrada e saída verificáveis); `.callout` "Risco e retorno" (o que pode dar errado e como voltar). A fase de virada traz um **roteiro passo a passo** (`ol`).
9. **Riscos da transição:** tabela risco × fase × mitigação × sinal de alerta.
10. **Lacunas e premissas:** o que falta no DR para fechar a transição (DR-04, 06, 07, 08, 09, 12, 27, 28, 32), com o impacto em cada fase.
11. **Como ler** (`.callout`): escala de esforço, papel de premissa × fato, e que fases não têm datas de propósito.

Esforço total da transição pela mesma regra do técnico: todas as fases Baixo → Baixo; no máximo uma Alto e o resto até Médio → Médio; duas ou mais Alto → Alto.

## Diagramas

SVG inline, `viewBox="0 0 760 500"`, fonte Inter. Estilo:
- caixa: `fill #fff`, `stroke #b8b8b8`, `rx 8`;
- serviço principal ou cluster: `fill #f2eafa`, `stroke #7f2ec9`;
- ausente ou a construir: tracejado laranja `#ee7c38`;
- setas cinza `#8d8d8d` com marcador; títulos `#121212` peso 600; subtítulos `#626262` 11,5 px;
- legenda no rodapé do SVG e `figcaption` explicando a origem (reconstruído do código, ou proposta com premissas).

Mantenha rótulos longe das setas e dos títulos de grupo, e confira no PDF de conferência se nada se sobrepõe.
