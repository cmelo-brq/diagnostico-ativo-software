# Diagnóstico de ativo de software (skill para Claude) · v1.1

Skill que transforma um **Data Request preenchido** e o **código-fonte** de um sistema de terceiros em três entregáveis no design system BRQ:

1. **Parecer executivo** (Word, .docx): linguagem de negócio, para quem decide.
2. **Relatório técnico** (Word, .docx): evidências, com o data request e o arquivo de cada achado.
3. **Apresentação** (PDF): 10 slides 16:9 com o consolidado.

Os três respondem às mesmas cinco perguntas: qual é a qualidade do projeto, consigo conectar ao meu ecossistema, consigo absorver e com qual esforço, qual o esforço para alterar, e vale a pena. Usam as lentes do Gartner (TIME, Pace-Layered e opções de modernização). O esforço aparece só em níveis (Baixo, Médio, Alto), sem valores em dinheiro nem prazos.

## Como funciona

- A skill **não cria** o Data Request: pede um DR pronto, com os anexos e o código.
- Varre tudo, confronta o DR com o código e registra cada fato com a origem.
- O que faltar vira **lacuna sinalizada** no relatório, nunca um dado inventado.
- Gera os relatórios em Word, editáveis, e a apresentação em PDF. Na entrega vão só esses três arquivos.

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

Requisitos para o render: **Node.js** (gera os .docx; as dependências são instaladas pelo `npm` na primeira execução) e **Microsoft Edge ou Google Chrome** (capa e diagramas do Word e PDF da apresentação). A apresentação usa a fonte Inter do Google Fonts, então o render precisa de internet; sem ela, cai para a fonte do sistema. Os .docx usam Arial, presente em qualquer Word. Em macOS/Linux, o `render.sh` usa `python3`.

## Uso

Peça algo como: *"Faça o diagnóstico deste ativo. Segue o Data Request preenchido, os anexos e o repositório. O destino é Node.js em EKS atrás do API Gateway."*

## Estrutura

No repositório, a skill fica em `plugins/diagnostico-ativo-software/skills/diagnostico-ativo-software/`:

```
diagnostico-ativo-software/
├── SKILL.md                  fluxo e princípios
├── references/
│   ├── regras.md             regras calibradas (sem dinheiro, sem prazos, lacunas…)
│   ├── data-request.md       os 32 itens do DR e qual pergunta cada um alimenta
│   ├── perguntas.md          réguas de nota, encaixe, esforço, Gartner, riscos
│   ├── metodo.md             como varrer o DR, os anexos e o repositório
│   ├── entregaveis.md        estrutura seção a seção dos três documentos
│   └── componentes.md        classes CSS e trechos de HTML
├── assets/
│   ├── brq-report.css · brq-slides.css · logo-brq.svg
│   └── exemplo-px-operations/  exemplo completo (DR simulado)
└── scripts/
    ├── render.ps1            Windows
    ├── render.sh             macOS / Linux
    └── render-docx.js        HTML → Word no visual BRQ (Node.js)
```

## Exemplo

`assets/exemplo-px-operations/` traz os três documentos de um caso de teste feito sobre o repositório público [dsbraz/px-operations](https://github.com/dsbraz/px-operations). O código é real, mas as respostas do fornecedor no DR são simuladas.

## Limitações da v1.1

- Não compila nem executa o código do ativo, e a cobertura de testes só aparece se vier no DR.
- Sem as ADRs do adquirente, a aderência é medida contra ADRs simuladas, e os relatórios dizem isso.
- A fonte Aspekta do design system BRQ não é embutida, porque a licença dela não foi confirmada.
- No Word, a capa e os diagramas entram como imagem; o resto do texto, as tabelas e os selos são editáveis.
- A marca e o logo BRQ são de uso da BRQ; confirme a permissão antes de publicar a skill em repositório público.
