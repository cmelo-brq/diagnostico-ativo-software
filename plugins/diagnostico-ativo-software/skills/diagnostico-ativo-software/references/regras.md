# Regras calibradas

Cada regra veio de uma correção do usuário durante a calibração. Siga todas.

## Conteúdo

- **Perguntas primeiro.** Os documentos são organizados pelas 5 perguntas (`perguntas.md`). Não organize por dimensão de análise (scorecard, segurança, qualidade…). Em cada seção: a resposta direta numa linha com um chip, depois a evidência.
- **Sem dinheiro.** Nenhum valor em R$, US$ ou outra moeda, nem "custo de X". O item DR-31 (custos) pode aparecer no anexo só como "recebido / não recebido", sem os valores.
- **Sem prazos.** Nenhuma data de entrega, duração, cronograma, "semanas", "meses" ou "pessoas × tempo". Exceções aceitas por serem fatos do fornecedor, não estimativas: datas do histórico (commits, incidentes, migrations) e o roadmap do fornecedor citado como risco (ex.: "módulo novo previsto para o 1º tri"). "Prazo de guarda/descarte" da LGPD é termo jurídico e pode aparecer.
- **Esforço em níveis.** Só Baixo, Médio ou Alto, sempre com a escala escrita no documento:
  - **Baixo:** ajuste pontual, sem mudar a arquitetura.
  - **Médio:** trabalho dedicado de uma frente, com mudanças de código ou de infraestrutura.
  - **Alto:** trabalho extenso, que atravessa várias partes do sistema ou depende de outras áreas.
- **Lacunas visíveis.** Item do DR ausente ou parcial aparece como lacuna, com o ID: "Não informado (DR-21)". Uma resposta que dependa só de lacunas recebe o chip `info` "Sem base" em vez de uma nota.
- **Premissas declaradas.** O que não veio do DR nem do código e foi assumido (ex.: o adquirente usa RDS) é escrito como premissa e listado em "O que falta para o parecer definitivo".
- **ADRs.** Com as ADRs reais do adquirente, meça a aderência a elas. Sem elas, derive ADRs do ecossistema informado e marque a tabela como **simulada**.
- **Código vence o DR.** Quando o DR disser uma coisa e o código outra, use o código e registre a divergência como achado no anexo.
- **Gartner.** Sempre inclua as três lentes (TIME, Pace-Layered, opções de modernização). No executivo, em um parágrafo de linguagem simples; no técnico, numa tabela.
- **Fricção organizacional separada da técnica.** Ex.: linguagem diferente da do time não impede a conexão técnica; é tratada em "alterar" e nos riscos.

## Linguagem

- **Executivo:** linguagem de negócio. Sem siglas técnicas sem explicação (troque "CI/CD" por "esteira que testa antes de publicar", "RBAC" por "perfis de acesso", "pentest" por "teste de invasão"). Cada pergunta termina com o quadro "O que isso significa para você".
- **Técnico:** preciso, com nome de arquivo, linha, pacote e versão. Cada linha de tabela de achados tem a coluna DR.
- **Apresentação:** uma ideia por slide, título que já é a conclusão, no máximo ~6 itens por slide.
- Português do Brasil, frases curtas, voz ativa. Números no formato brasileiro (1.809; 3,5).

## Privacidade

- Não use o nome do cliente que aparecer no modelo de DR.
- Não reproduza nomes de pessoas encontrados no código ou no histórico Git (autores, listas de equipe); use papéis ("um desenvolvedor sênior fez 93% dos commits").
- Não inclua e-mails, tokens, segredos ou dados pessoais de exemplo encontrados no repositório.

## Forma

- Na pasta de entrega ficam só os três .docx e a apresentação (.pptx e .pdf). HTML, diagramas, `fatos.md` e os PDFs de conferência ficam na pasta de trabalho.
- Não force quebras de página, exceto antes do anexo e do inventário; quebras forçadas deixam páginas meio vazias. Use `.keep` só em blocos pequenos.
- Antes de entregar, leia os PDFs de conferência e o da apresentação página por página.
- Nomes dos arquivos: `1 - Parecer executivo - <ativo>.docx`, `2 - Relatorio tecnico - <ativo>.docx`, `3 - Apresentacao - <ativo>.pptx` e `.pdf`, `4 - Relatorio de transicao - <ativo>.docx`.
- Fonte: Inter (Google Fonts, precisa de internet no render; sem internet cai para a fonte do sistema). A fonte Aspekta do design system BRQ não é embutida, porque a licença dela não foi confirmada.
