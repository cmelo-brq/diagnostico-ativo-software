# Componentes HTML

Os HTMLs ficam na pasta de trabalho e referenciam `brq-report.css` / `brq-slides.css` e `logo-brq.svg` pelo nome, sem caminho; o script de render copia esses arquivos. Cabeçalho de cada documento A4:

```html
<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>Diagnóstico ATIVO · Relatório técnico</title>
<link rel="stylesheet" href="brq-report.css">
<style>@page { @top-right { content: "Diagnóstico ATIVO · Relatório técnico"; } }
.answer, h3 { break-after: avoid; } tr { break-inside: avoid; }</style>
</head><body>
```

## Relatórios A4 (`brq-report.css`)

| Classe | Uso |
|---|---|
| `section.cover` com `img.logo`, `.cover-main` (`.eyebrow`, `h1`, `.doc-type`), `dl.cover-meta` (3 `div` com `dt`/`dd`), `.cover-bar` | Capa de página inteira |
| `section.verdict` com `p.label`, `p.headline`, `p` | Parecer/veredito em destaque |
| `.kpis` > 3 × `.kpi` (`p.k-label`, `p.k-value`, `p.k-note`) | Indicadores; para 6, use dois blocos `.kpis` |
| `.qa` > `.qa-row` (`.qa-n`, `.qa-q`, `.qa-a`, `.qa-s`) | Quadro das 5 respostas |
| `h2` / `h2.no-num` | Seção numerada / sem número |
| `p.answer` + `span.chip` | Resposta direta no topo de cada pergunta |
| `span.chip.good` / `.warn` / `.danger` / `.info` | Selos de status e de nível |
| `table`, `th.num`/`td.num`, `tr.total` | Tabelas; linha de total |
| `td.dr` / `span.dr` | Referência a DR (mono roxo) |
| `.two-col` | Duas colunas (facilita/dificulta, frentes) |
| `.callout` | "O que isso significa para você", "Como ler" |
| `span.tag-mock` | Marca "simulado" |
| `figure` + `figcaption` | Diagramas |
| `ul.check` | Checklist |
| `.small`, `.muted`, `.keep`, `.page-break` | Utilitários (use `.page-break` e `.keep` com parcimônia) |

Chips de nível: Baixo = `good`, Médio = `warn`, Alto = `danger`. Para riscos, invertido no sentido de gravidade: probabilidade/impacto Alto = `danger`, Médio/Média = `warn`, Baixo/Baixa = `good`.

Tabelas: não use `rowspan` (o conversor para Word só aceita `colspan`); repita o texto na linha seguinte quando precisar.

Diagrama em arquivo separado: escreva `diagrama-atual.svg.html` na pasta de trabalho e coloque no HTML `<!--DIAGRAM:diagrama-atual.svg.html-->` onde a figura deve entrar. O render substitui o marcador pelo conteúdo do arquivo. Também é possível pôr o `<svg>` direto no HTML, dentro de `<figure>`.

## Slides 16:9 (`brq-slides.css`)

Cada slide é `section.slide`; `section.slide.dark` para fundo escuro. Rodapé: `<img class="foot" src="logo-brq.svg" alt=""><span class="foot-text">Diagnóstico ATIVO</span>` (em slide escuro, `style="filter:invert(1)"` no logo). Anotação do apresentador: atributo `data-notes="texto"` na `section.slide`; o `render-pptx.js` grava nas anotações do PowerPoint.

| Classe | Uso |
|---|---|
| `.cover-s` com `.ring`, `.logo`, `.main` (`.kicker`, `h1`, `.sub`, `.meta`), `.bar` | Capa |
| `p.kicker`, `h2.title`, `div.body` (`.center`), `p.lead` | Estrutura do slide |
| `p.big-verdict` com `em` | Veredito grande |
| `.kpis` > `.kpi` (`p.l`, `p.v`, `p.n`) | Indicadores |
| `.cards` > `.card` (`.n`, `p.q`, `p.a`, `.chip`) | 5 perguntas |
| `.cols` com `h3` e `ul` | Duas colunas |
| `p.answer` | Resposta com chip |
| `.fit` > `div` (`.chip`, `b`, `span.t`) | Pontos de encaixe |
| `.bars` com `.lab` (`small`), `.track > i` (largura em %; `i.alt` para a alternativa), `.val` | Barras de esforço |
| `.total-line`, `p.legend`, `p.note` | Total, legenda, nota |
| `ol.steps` | Condições numeradas |
| `.stack > div` (largura e cor inline) | Barra empilhada da origem dos DRs |
| `table.mini` | Tabela pequena |
