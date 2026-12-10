# Método de varredura

Objetivo: chegar a fatos verificáveis, cada um com a origem, num `fatos.md` de trabalho. Os relatórios só usam o que está lá.

## 1. Planilha do DR

- Leia todas as abas e colunas. Se houver uma skill de planilhas disponível, use-a; senão, descompacte o xlsx e leia `xl/worksheets/sheet*.xml` e `xl/sharedStrings.xml`.
- Monte uma tabela ID → status → resposta → anexos citados.
- Abra cada anexo citado (PDF, imagem, planilha, relatório). Anexo ilegível ou ausente é lacuna.

## 2. Repositório

Prefira o clone com histórico Git (DR-01). Sem Git, use o zip e marque como lacuna as métricas de histórico. Em Windows, extraia para um caminho curto (ex.: `C:\t\src`), porque caminhos longos truncam a extração.

| O que levantar | Como | Vai para |
|---|---|---|
| Stack e versões | Arquivos de projeto/build (`*.csproj`, `package.json`, `pom.xml`, `go.mod`, `requirements*.txt`, `Dockerfile`) | Inventário, dependências |
| Estrutura | Projetos/módulos e o papel de cada um; contagem de arquivos e linhas por projeto, separando produção, testes e código gerado (migrations, clientes gerados) | Inventário |
| Arquitetura | Direção das dependências entre módulos; testes de arquitetura; desvios em relação ao padrão declarado (README, AGENTS.md, ADRs) | P1, diagrama atual |
| API | Contrato (OpenAPI/AsyncAPI) e rotas no código: caminhos, operações, quais são anônimas, versionamento | P2, superfície da API |
| Dados | Modelo (entidades, tabelas), migrations (conte só as migrations, não arquivos auxiliares), procedures, triggers, jobs; dados pessoais por tabela e campo | P2, P3, LGPD |
| Testes | Projetos de teste, número de testes por camada, uso de banco real, ferramenta de cobertura | P1 |
| Complexidade | Maiores arquivos de produção, `catch` genéricos, código morto, TODO/FIXME | P1, P4, pontos quentes |
| Segurança | Autenticação (emissor, audiência, política padrão), autorização (papéis, políticas), rate limit, cabeçalhos/CSP, CORS, tratamento de erros, segredos no repositório, usuário do contêiner | Segurança em detalhe |
| Entrega | Workflows de CI, scripts de deploy, IaC, manifestos | P3 |
| Observabilidade | Logs, métricas, traces, health checks, alertas | P3 |
| Integrações | Clientes HTTP, filas, arquivos, e-mails, listas fixas no código que deveriam vir de outro sistema | P2 |
| Histórico Git | Commits, período, autores e a parcela de cada um (sem nomes nos relatórios), frequência | P1, riscos |

Em cada fato do código, guarde o caminho e, quando ajudar, a linha (`src/Api/Program.cs:57-73`).

## 3. Confronto DR × código

Para cada item do DR que o código também responde, compare. Divergência vira achado no anexo ("DR informa 16 migrations; o código tem 8"). Item que só o DR responde é citado como "informado pelo fornecedor".

## 4. Ecossistema de destino

Do DR-29 e das ADRs: stack padrão, plataforma de execução, borda de API, banco, identidade, segredos, observabilidade, esteira, regras de dados (residência). O que não vier informado e for preciso para comparar vira premissa declarada.

## 5. O que não fazer

- Não compilar nem executar o código, a menos que o usuário peça e o ambiente permita; diga nas limitações se não foi executado.
- Não chamar serviços do fornecedor nem ambientes de produção.
- Não registrar segredos encontrados; se houver, o achado é "segredo versionado em <arquivo>", sem o valor.
