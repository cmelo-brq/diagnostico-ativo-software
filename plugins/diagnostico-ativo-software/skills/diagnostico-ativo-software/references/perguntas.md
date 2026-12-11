# As 5 perguntas e as réguas

Todos os documentos respondem a estas perguntas, nesta ordem e com estes textos:

1. Qual é a qualidade do projeto?
2. Consigo conectar ao meu ecossistema?
3. Consigo absorver? Qual o esforço?
4. Qual o esforço para alterar o software?
5. Vale a pena?

Chips: `good` (verde), `warn` (amarelo), `danger` (vermelho), `info` (roxo, neutro ou "sem base").

## 1. Qualidade: nota de 0 a 5

Avalie 8 aspectos. Cada um recebe **Forte** (5), **Atenção** ou **Parcial** (3) ou **Fraco** (1). A nota é a média, arredondada para o 0,5 mais próximo (meio para cima).

| Aspecto | Forte quando | Fraco quando | DRs |
|---|---|---|---|
| Arquitetura | Camadas ou módulos claros, dependências controladas (de preferência por teste) | Acoplamento difuso, lógica espalhada | 02, 05 |
| Testes | Suíte ampla, com integração real, execução recente estável | Poucos testes ou suíte quebrada | 15, 16 |
| Padrões e revisão | Regras escritas, revisão obrigatória, dívidas declaradas | Sem regra nem revisão | 14 |
| Complexidade | Arquivos e funções de tamanho razoável, poucos pontos quentes | Pontos quentes grandes e críticos | 13 |
| Dependências | Atuais, sem descontinuados nem vulneráveis | Obsoletas ou vulneráveis | 03, 23 |
| Análise automática | SAST e SCA ativos e funcionando | Nenhuma | 13, 23 |
| Documentação | README, ADRs, runbooks, onboarding | Nada além do README | 05, 25 |
| Governança da entrega | Esteira que testa antes de publicar | Publicação manual | 17 |

Chip da resposta: nota ≥ 3,5 `good` "Boa"; de 2,5 a 3,0 `warn` "Regular"; ≤ 2,0 `danger` "Fraca". Aspecto sem base no DR nem no código: "Sem base", fora da média, e diga quantos aspectos entraram.

## 2. Conexão: pontos de encaixe

Liste os pontos de encaixe do ecossistema de destino (DR-29). Use de 5 a 8, por exemplo: estilo de arquitetura (microsserviços), plataforma de execução, borda de API, banco de dados, identidade, mensageria, linguagem/stack, outros sistemas. Cada ponto recebe:

- **Encaixa** (`good`): entra como está.
- **Com ajustes** ou **Com migração** (`warn`): entra com trabalho conhecido.
- **Não encaixa** (`danger`): diverge do padrão ou não existe.

KPI "Encaixe na arquitetura" = (Encaixa + Com ajustes + Com migração) **de** total. A resposta é "Sim" se a maioria encaixar, mesmo com ajustes; "Não" se a borda de API, a identidade ou a plataforma não encaixarem e o ajuste exigir reescrever o sistema.

## 3. Absorção: componentes, frentes e esforço

**Componentes (técnico).** Uma linha por componente (linguagem e sustentação, integração, borda de API, rede/proxy, banco, entrega e ambientes, execução, front-end, limite de taxa, migrations, segredos, observabilidade, imagem…), com hoje × destino e dificuldade **Baixa / Média / Alta**.

**Frentes (técnico e executivo e de transição).** Agrupe as entregas em frentes, normalmente: Pessoas, Segurança e LGPD, Mudança para a nuvem de destino, Integração. Cada frente recebe um nível de esforço pela escala de `regras.md`.

**Esforço total:**
- todas as frentes Baixo → **Baixo**;
- no máximo uma frente Alto e as outras até Médio → **Médio**;
- duas ou mais frentes Alto, ou uma frente Alto que depende de outras áreas fora do controle do adquirente → **Alto**.

**Plano (técnico).** Entregas numeradas com frente, dependências ("depende de") e nível. Sem datas nem durações. Ordem típica: contrato e conhecimento → segurança básica → esteira e ambiente de homologação → plataforma de destino → dados → borda → pentest no ambiente novo → integrações → desligar o ambiente antigo.

## 4. Alterar

Responda em duas leituras: para um time que já domina a stack, e para o time do adquirente no começo (se a stack for diferente). Mostre uma tabela "tipo de mudança × esforço" (regra existente, nova tela, área mais complexa, novo módulo, trocar banco/nuvem, reescrever partes) e duas listas: o que facilita e o que dificulta, com o DR de cada item no técnico.

## 5. Vale a pena: opções e lentes do Gartner

Compare pelo menos três opções com nível de esforço: **absorver e adaptar**, **manter como está**, **reescrever/substituir**. Mostre também o esforço depois de absorvido (sustentação, operação, evoluções opcionais).

Lentes, sempre presentes:

- **TIME** (portfólio de aplicações, adequação técnica × valor de negócio): **Tolerate** (tolerar: técnica boa, valor baixo), **Invest** (investir: técnica e valor altos, ou lacunas que se resolvem com investimento), **Migrate** (migrar: valor alto, técnica ruim), **Eliminate** (eliminar: técnica e valor baixos).
- **Pace-Layered:** **sistema de registro** (processo padrão, muda pouco), **sistema de diferenciação** (processo próprio da empresa), **sistema de inovação** (experimento).
- **Opções de modernização:** encapsular, rehospedar, replataformar, refatorar, rearquitetar, reconstruir, substituir. Indique a combinação recomendada e por que as outras não.

Veredito da capa, um destes: "Pode ser absorvido.", "Pode ser absorvido, com condições.", "Não recomendado no estado atual." Condições sempre com **quando** (antes da compra, na compra, antes de ampliar o uso, depois da migração) e **quem conduz (sugestão)**.

## Riscos

De 4 a 8 riscos, cada um com probabilidade (Baixa/Média/Alta), impacto (Baixo/Médio/Alto) e o que fazer. Os de sempre a verificar: concentração de conhecimento, stack diferente do time, autorização e auditoria, LGPD e residência de dados, regressão por falta de esteira, conflito com o roadmap do fornecedor, dependência de outras áreas para integrar.
