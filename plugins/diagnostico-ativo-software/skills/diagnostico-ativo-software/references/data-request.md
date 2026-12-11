# Data Request de referência (32 itens)

A skill **não preenche** o DR: ela entrega o modelo em branco quando não há DR, confere o DR recebido contra esta lista e cobra o que falta. A planilha do usuário costuma ter as colunas ID, Dimensão, Item solicitado, Prioridade (Alta/Média/Baixa), Status (Não solicitado, Solicitado, Parcial, Recebido, Bloqueado), O que revela, Enviado, Responsável, Solicitado em, Recebido em, Observações, e às vezes Resposta recebida e Origem. Leia todas as colunas e todas as abas.

## Como tratar cada item

| Situação no DR | Tratamento |
|---|---|
| Recebido, com resposta e anexo | Use, citando o ID |
| Recebido, mas o código contradiz | Use o código; registre a divergência como achado |
| Parcial | Use o que veio; o que falta vira lacuna |
| Solicitado, Não solicitado, Bloqueado ou vazio | Lacuna. Se o código responder, use o código e diga isso |
| Anexo citado e não entregue | Lacuna |

## Itens

| ID | Dimensão | Item | O que revela | Alimenta |
|---|---|---|---|---|
| DR-01 | Código | Código-fonte completo com histórico Git | Tamanho, idade, ritmo, concentração de autoria | P1, P4 |
| DR-02 | Código | Lista de repositórios e papel de cada um | Escopo do ativo, fronteiras, monorepo ou não | P2 |
| DR-03 | Código | Arquivos de build e dependências | Stack, versões, licenças, componentes obsoletos | P1 |
| DR-04 | Arquitetura | Deploy e infraestrutura (Docker, K8s/Helm, Terraform) | Como roda, acoplamento à nuvem atual | P3 |
| DR-05 | Arquitetura | Diagramas e ADRs | Decisões registradas, arquitetura declarada | P1 |
| DR-06 | Arquitetura | Inventário de ambientes | Homologação, isolamento, maturidade | P3 |
| DR-07 | Dados | Esquema do banco, migrations, procedures, jobs | Regra de negócio no banco, complexidade de migração | P2 |
| DR-08 | Dados | Volume, backup e retenção | Tamanho da migração de dados, RPO real | P3 |
| DR-09 | Dados | Mapeamento de dados pessoais (LGPD) | Base legal, residência, retenção | P3 |
| DR-10 | Integração | Contratos de API | Facilidade de publicar no gateway e integrar | P2 |
| DR-11 | Integração | Tópicos e filas de mensageria | Integração assíncrona existente | P2 |
| DR-12 | Integração | Sistemas externos | Dependências que precisam ser religadas | P2 |
| DR-13 | Qualidade | Análise estática (Sonar ou similar) | Dívida técnica, pontos quentes | P1, P4 |
| DR-14 | Qualidade | Padrões de código e política de revisão | Governança do desenvolvimento | P1 |
| DR-15 | Testes | Cobertura e suíte de testes | Segurança para alterar | P1, P4 |
| DR-16 | Testes | Execuções recentes de teste | Suíte estável ou quebrada | P1 |
| DR-17 | Entrega | Configuração de CI/CD | Automação da entrega | P3, P4 |
| DR-18 | Entrega | Histórico de deploys (6–12 meses) | Frequência, taxa de falha de mudança | P4 |
| DR-19 | Entrega | Branches e processo de release | Versionamento, rastreabilidade | P4 |
| DR-20 | Operação | Dashboards, logs e alertas | Observabilidade | P3 |
| DR-21 | Operação | Incidentes, postmortems, SLAs | Estabilidade e maturidade operacional | P3 |
| DR-22 | Segurança | Pentest e auditorias | Vulnerabilidades conhecidas | P3 |
| DR-23 | Segurança | Varreduras SCA/SAST | Componentes vulneráveis | P1 |
| DR-24 | Segurança | Gestão de segredos e modelo de autenticação/autorização | Encaixe na identidade corporativa, perfis, auditoria | P2, P3 |
| DR-25 | Documentação | READMEs, onboarding, runbooks | Facilidade de transferir conhecimento | P1 |
| DR-26 | Time | Quem mantém o quê, senioridade, fornecedores | Concentração de conhecimento | P3, P4 |
| DR-27 | Integração | Integrações sem API (arquivos, banco direto, FTP, planilhas, passos manuais) | Integrações escondidas | P2 |
| DR-28 | Insumos de arquitetura | Requisitos não funcionais (disponibilidade, latência, volume, RTO/RPO) | Dimensionamento no destino | P3, P5 |
| DR-29 | Insumos de arquitetura | Padrões de tecnologia do adquirente (stack, nuvem, plataforma) | O alvo contra o qual se mede o encaixe | P2, P5 |
| DR-30 | Insumos de roadmap | Backlog técnico e dívidas conhecidas | Trabalho já previsto | P4, P5 |
| DR-31 | Insumos de roadmap | Custos de infraestrutura, licenças, fornecedores | Contratos a transferir (os valores não entram nos relatórios) | P5 |
| DR-32 | Insumos de roadmap | Roadmap do produto e calendário do negócio | Conflitos com a absorção | P4, P5 |

P1 qualidade · P2 conexão · P3 absorção e esforço · P4 alterar · P5 vale a pena.

## Mínimo, essencial e recomendado

O modelo em branco (`assets/modelo-data-request.xlsx`) traz a coluna **Nível**. Mínimo para começar, mas quanto mais dados, melhor:

| Nível | Itens | Sem eles |
|---|---|---|
| **Mínimo** | DR-01 (código com histórico Git), DR-29 (padrões e plataforma-alvo do adquirente) | O diagnóstico não começa: sem código não há evidência; sem destino não há como medir encaixe |
| **Essencial** | DR-02, 03, 04, 06, 07, 08, 09, 10, 12, 15, 17, 24, 26, 27, 28, 32 | A resposta sai, mas com **baixa confiança** e a lacuna em destaque |
| **Recomendado** | DR-05, 11, 13, 14, 16, 18, 19, 20, 21, 22, 23, 25, 30, 31 | Melhora a precisão; a skill mede parte disso no código |

O que cada entregável mais precisa (além dos Mínimos):

| Entregável | Itens que mais pesam |
|---|---|
| 1. Relatório técnico | Todos; pesam mais DR-02, 03, 04, 07, 10, 12, 15, 17, 24, 27 (arquitetura, dados, integrações, testes, entrega, segurança) |
| 2. Executivo e de transição | Parte 1 (decisão): DR-15, 17, 26, 28, 32 (qualidade, entrega, time, requisitos, agenda). Parte 2 (fases): DR-04, 06, 07, 08, 09, 12, 27, 28, 32 (infra atual, ambientes, dados e volume, LGPD, integrações, RNF com RTO/RPO, janelas do negócio) |
| 3. Apresentação | Os mesmos dos dois relatórios; não usa nada que não esteja neles |

## Como cobrar o que falta

Quando o DR chega incompleto, a skill prepara a segunda rodada em `cobranca-dr.md` (arquivo de trabalho):

1. **Ordem por impacto.** Mínimos primeiro, depois Essenciais, depois Recomendados. Dentro do nível, os que alimentam mais perguntas e entregáveis vêm antes.
2. **Uma pergunta por item, fechada.** Diga o que se quer e em que formato. Ruim: "Mandem a documentação de infra". Bom: "DR-04: enviem os Dockerfiles e os arquivos de deploy usados em produção (Terraform, Helm ou scripts), ou confirmem que não existem."
3. **Por que importa, em uma linha.** "Sem isso, a parte de transição não consegue dizer quantas peças sobem em produção."
4. **Parcial e contradição também se cobram.** Item parcial: peça só o que faltou. Resposta que o código contradiz: mostre a divergência e peça confirmação.
5. **Nunca sugira a resposta.** A pergunta não traz o valor esperado (nada de "confirmem que são 16 migrations").

Formato de cada linha: `DR-XX · Nível · Pergunta · Formato esperado · O que destrava`.

## Origem no anexo do técnico

Cada linha do anexo diz de onde veio a resposta: **DR** (fornecedor), **Repositório** (verificado no código), **DR + repositório**, **Análise** (medida pela skill), **Premissa** ou **Lacuna**. Em cenário de teste com respostas simuladas, use **Mock** e avise na capa e no anexo.
