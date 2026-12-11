# Diagnóstico de ativo de software (skill para Claude) · v2.0

Skill que transforma um **Data Request preenchido** e o **código-fonte** de um sistema de terceiros em três artefatos no design system BRQ, pensados para aquisições de software (maturidade da solução e compatibilidade com o ecossistema de quem compra):

1. **Relatório técnico** (Word, .docx): o mais completo. Maturidade e compatibilidade, só na camada técnica, com todos os data requests, as-is e to-be. É a base de evidência dos outros dois.
2. **Relatório executivo e de transição** (Word, .docx): parte 1, a decisão em linguagem de negócio (vale a pena?); parte 2, as fases para chegar ao destino, com entregas, critérios de início e de saída e plano de retorno.
3. **Apresentação** (PowerPoint, .pptx): cerca de 12 slides em narrativa, com anotações do apresentador.

Juntos respondem às mesmas cinco perguntas: qual é a qualidade do projeto, consigo conectar ao meu ecossistema, consigo absorver e com qual esforço, qual o esforço para alterar, e vale a pena. Usam as lentes do Gartner (TIME, Pace-Layered e opções de modernização). O esforço aparece só em níveis (Baixo, Médio, Alto), sem valores em dinheiro nem prazos.

## Como funciona

- A skill **não preenche** o Data Request. Sem DR, ela entrega o modelo em branco (`assets/modelo-data-request.xlsx`) e diz o mínimo para começar: o código com histórico e os padrões do ecossistema de destino. Quanto mais itens vierem, maior a confiança.
- Com o DR incompleto, lista o que falta por impacto e redige as perguntas de segunda rodada para o fornecedor.
- Varre tudo, confronta o DR com o código e registra cada fato com a origem.
- O que faltar vira **lacuna sinalizada** no relatório, nunca um dado inventado.
- Gera os relatórios em Word e a apresentação em PowerPoint, todos editáveis. Na entrega vão só esses três arquivos, sem PDF.

## Instalação

### Pelo zip (Claude.ai e app desktop)

1. Baixe [`diagnostico-ativo-software.zip`](https://github.com/cmelo-brq/diagnostico-ativo-software/releases/latest/download/diagnostico-ativo-software.zip) na página de [Releases](https://github.com/cmelo-brq/diagnostico-ativo-software/releases/latest). O mesmo arquivo está em [`dist/`](dist/diagnostico-ativo-software.zip).
2. No Claude, abra **Configurações → Capacidades → Skills** e clique em **Enviar skill**.
3. Escolha o zip, sem descompactar.

Não use o botão "Code → Download ZIP" do GitHub: ele baixa o repositório inteiro, e o Claude não encontra o `SKILL.md` lá dentro.

### Claude Code

Como plugin:

```
/plugin marketplace add cmelo-brq/diagnostico-ativo-software
/plugin install diagnostico-ativo-software@diagnostico-ativo-software
```

Ou manualmente: descompacte o zip em `~/.claude/skills/`.

Requisitos para o render: **Node.js** (gera os .docx e o .pptx; as dependências são instaladas pelo `npm` na primeira execução) e **Microsoft Edge ou Google Chrome** (capa e diagramas do Word, medição dos slides e PDFs de conferência na pasta de trabalho). A apresentação usa a fonte Inter do Google Fonts, então o render precisa de internet; sem ela, cai para a fonte do sistema. Os .docx e o .pptx usam Arial, presente em qualquer Office.

## Uso

Peça algo como: *"Faça o diagnóstico deste ativo. Segue o Data Request preenchido, os anexos e o repositório. O destino é Node.js em EKS atrás do API Gateway."*

## Estrutura

No repositório, a skill fica em `plugins/diagnostico-ativo-software/skills/diagnostico-ativo-software/`:

```
diagnostico-ativo-software/
├── SKILL.md                  fluxo e princípios
├── references/
│   ├── regras.md             regras calibradas (sem dinheiro, sem prazos, lacunas…)
│   ├── data-request.md       os 32 itens do DR, nível mínimo/essencial/recomendado e como cobrar
│   ├── perguntas.md          réguas de nota, encaixe, esforço, Gartner, riscos
│   ├── metodo.md             como varrer o DR, os anexos e o repositório
│   ├── entregaveis.md        estrutura seção a seção dos três artefatos
│   └── componentes.md        classes CSS e trechos de HTML
├── assets/
│   ├── modelo-data-request.xlsx  DR em branco para enviar ao fornecedor
│   ├── brq-report.css · brq-slides.css · logo-brq.svg
│   └── exemplo-px-operations/  exemplo completo (DR simulado)
└── scripts/
    ├── render.ps1            Windows
    ├── render.sh             macOS / Linux
    ├── render-docx.js        HTML → Word no visual BRQ (Node.js)
    └── render-pptx.js        slides HTML → PowerPoint editável (Node.js)
```

## Exemplo

`assets/exemplo-px-operations/` traz os três artefatos de um caso de teste feito sobre o repositório público [dsbraz/px-operations](https://github.com/dsbraz/px-operations). O código é real, mas as respostas do fornecedor no DR são simuladas.

## Limitações da v2.0

- Não compila nem executa o código do ativo, e a cobertura de testes só aparece se vier no DR.
- Sem as ADRs do adquirente, a aderência é medida contra ADRs simuladas, e os relatórios dizem isso.
- A fonte Aspekta do design system BRQ não é embutida, porque a licença dela não foi confirmada.
- No Word, a capa e os diagramas entram como imagem; o resto do texto, as tabelas e os selos são editáveis.
- No PowerPoint, cada texto é uma caixa editável em Arial e as formas são nativas; logo e diagramas entram como imagem.
- A marca e o logo BRQ são de uso da BRQ; confirme a permissão antes de publicar a skill em repositório público.
