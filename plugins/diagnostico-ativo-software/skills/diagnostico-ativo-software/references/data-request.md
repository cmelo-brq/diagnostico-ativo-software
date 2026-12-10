# Data Request de referência (32 itens)

A skill **não gera** o DR: ela confere o DR recebido contra esta lista. A planilha do usuário costuma ter as colunas ID, Dimensão, Item solicitado, Prioridade (Alta/Média/Baixa), Status (Não solicitado, Solicitado, Parcial, Recebido, Bloqueado), O que revela, Enviado, Responsável, Solicitado em, Recebido em, Observações, e às vezes Resposta recebida e Origem. Leia todas as colunas e todas as abas.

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

## Origem no anexo do técnico

Cada linha do anexo diz de onde veio a resposta: **DR** (fornecedor), **Repositório** (verificado no código), **DR + repositório**, **Análise** (medida pela skill), **Premissa** ou **Lacuna**. Em cenário de teste com respostas simuladas, use **Mock** e avise na capa e no anexo.
