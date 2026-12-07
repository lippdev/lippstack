# Notion: bancos, campos e modelos

Workspace: **Gestão de Produtos & Projetos Tecnologia - Novo**. Os nomes dos campos abaixo são os do banco; confira o schema com um fetch antes de escrever, porque campos mudam.

Título das páginas: prefixo do produto e da fase, ex. `Franquias V0 · Onboarding da franquia` (épico) e `[Franquias V0] Ajuste · …` (delivery). As páginas da Discovery levam só o nome do tema.

## [DB] Épicos (Principal)

**Campos:** Nome, Status, MosCow, Meta 2026, Contexto de Negocio (resumo + datas da fase + "Itens: BKL-…"), Bloqueios (cada risco com a situação: "R17: resolvido em 11/11/2026 (…; CA-42)"), Responsável, Data de inicio, Data de entrega estimada, Data Real Concluída, [DB] PROJETOS, [DB] Trilha de Discovery 1, [DB]Trilha de Delivery 1.

**Corpo:**
```
## Hipótese
**Se** …, **para** …, **então** ….
## Escopo da V0
**Bloco** (negrito) e bullets curtos por bloco.
## Fica fora
## Itens da planilha
- BKL-001 · Item · Must · CA-01
## Como validar (teste com cliente, dd/mm/aaaa)
## Fonte
Planilha … (fonte de verdade) e docs/specs/….
```

## [DB] Trilha de Discovery (ID DIS-xx)

Uma página por **tema**, com várias US.

**Campos:** Nome (o tema), Historia (HU) (todas as US em texto corrido: "US-03 Como …, quero …, para que …. US-28 …"), Contexto de Negócio (a regra em 2 ou 3 frases, com a data do PO), Fase (V0, V1…), Priorização (MoSCoW), Critérios de aceite escritos (✔ quando os CAs estão completos), Status, Aprovação QA, Aprovado por (quem do negócio aprovou e como: "Fulano (gerente da área), \"de acordo\" por e-mail na validação do projeto"), Data de aprovação, Evidência, Protótipo, Responsável, datas, [DB] Épicos, [DB]Trilha de Delivery 1.

**Status, em ordem:** Backlog → Discovery do Epico → Discovery HU → Prototipo → Documentação → Cenários de Testes (QA) → Aprovação → Validado (ou Bloqueado / Descartado).

**Corpo:**
```
**Histórias de usuário**
- **US-31** Como …, quero …, para que ….

**Critérios de Aceite**
- [ ] **CA-70 · Nome curto** (PO, 23/11/2026) regra completa…

**Funcionalidades · itens do backlog**
| ID | Item | Prioridade | Status | Depende de | Critério de aceite |

**O que pode travar**
- R20: resolvido em 12/11/2026 (…). Ou "—" com o motivo.

**Referências**
- Doc: `Arquivo.md`, Épico n (US-xx)
- Planilha: `….xlsx`, aba Backlog
- Protótipo: caminho de menus até a tela
```

## [DB] Trilha de Delivery (ID DEL-xx)

O PO cria só **🐞 Bug, 📈 Melhoria e 🩹 Ajuste**. Tarefa planejada (🧱) é do Tech Lead.

### Qual Natureza (definição do banco)
- **🐞 Bug:** diferente do que a HU, o CA ou o protótipo especificam (quebra, erro, dado errado).
- **🩹 Ajuste:** pequena mudança no que já foi entregue, **sem regra nova**, até 1 dia de dev.
- **📈 Melhoria:** coisa nova ou regra nova depois do handoff. **Exige a decisão do PO antes de ir para dev.**

Se não couber em Ajuste (regra nova ou mais de 1 dia), é Melhoria. Diga isso ao PO em vez de forçar.

### Fluxo (descrição do banco)
Quem acha registra → PO + TL triam na daily (Prioridade e Responsável; Melhoria passa antes pela decisão do PO) → o Dev leva até Homolog e preenche o PR → o QA leva a Review QA e Validação → o PO fecha em Em Produção o que é Crítico ou Alto; o resto, o QA fecha.
- **Prioridade vazia = ainda não triado** (é o que aparece na view "🔎 A triar"). **Ao criar, deixe Prioridade e Responsável vazios**; eles são da triagem.
- **Crítica:** produção parada ou dado errado para o cliente.
- Melhoria não aprovada agora vai para Backlog. Bug que não reproduz ou não vai ser feito vai para Descartado.

**Status:** Backlog → Aguardando Dev → Em Dev → Homolog → Review QA → Validação → Em Produção (ou Descartado).

### Criar sempre pelo template do banco
Os templates já preenchem Natureza, Disciplina, Planejamento da Tarefa e Status. Crie a página **a partir do template** (🐞 Bug, 🩹 Ajuste, 📈 Melhoria) e preencha o resto.

| Template | Disciplina | Planejamento da Tarefa | Status |
|---|---|---|---|
| 🐞 Bug | 🛠 Desenvolvimento | Resposta a Bug | Aguardando Dev |
| 🩹 Ajuste | 🛠 Desenvolvimento | Não Planejada | Aguardando Dev |
| 📈 Melhoria | 📋 Gestão / PO | Não Planejada | Aguardando Dev |

**Campos que o PO preenche:**
- **Nome:** `[Produto Fase] Título` (o título diz o problema ou a mudança).
- **Descrição:** uma ou duas frases, com a data e a origem ("Testes do PO em dev (19/11/2026), item 12. …").
- **Origem:** PO.
- **Ambiente:** onde foi visto, Dev ou Produção.
- **Tipo de Tarefa:** Bug usa 🔧 Correção de Bugs.
- **Ligações:** [DB] Épicos sempre; [DB] Trilha de Discovery quando houver a HU.

**Corpo:** as seções do template oficial, com os mesmos títulos (sem variar para "O que acontece", "O que esperamos"…), mais estas regras tiradas das melhores tasks (análise de 88 tasks, 07/12/2026):
- **"O que era esperado" / "Para" cita o CA e a data:** "(PO, 19/11/2026; CA-59)". Sem CA, cite a HU pelo nome.
- **Regra de negócio mudou?** Então não é Ajuste. Ou é Melhoria, ou o Ajuste traz o bloco de regra nova (modelo das DEL-227 e 254), e o CA muda primeiro no repo:
  `**Regra nova (PO, dd/mm/aaaa):** … · **Hoje:** … · **Continua igual:** … · **Muda:** CA-xx`
- **Fato separado de hipótese:** em Bug, a causa suspeita vai em "Em aberto: causa suspeita, não confirmada" (modelo da DEL-136).
- **Números quando houver:** tabela de valores ou de casos (DEL-211, 245).
- **Escopo fechado no Ajuste:** diga o que NÃO muda ("Não modificar nenhum outro campo da tela", DEL-132).
- **Sugestão de prioridade (para a triagem PO + TL):** uma linha com o motivo. O campo Prioridade continua vazio.
- **Bug sem passos de reprodução não sai.** Se for investigação, escreva "investigar" no título e o que já se sabe (DEL-258).
- **Evidência:** print ou tabela. Se o print ainda vai entrar, diga quem anexa.
- **Nunca** dado real de cliente, e-mail pessoal ou recado informal no corpo.

**Seções de cada template:**
```
🐞 Bug
### O que aconteceu        (uma frase: o que o usuário viu)
### O que era esperado     (cite a HU ou o CA, ex.: CA-42 da HU DIS-51)
### Como reproduzir        1. 2. 3.
### Onde                   Ambiente · tela/rota · perfil · CPF/ID de teste (nunca dado real de cliente)
### Evidência              print, vídeo, link do Sentry, request_id
### Pronto quando          [ ] Corrigido e com teste  [ ] QA reproduziu e validou  [ ] PO validou (só Crítica ou Alta)

🩹 Ajuste
### O que muda             de → para
### Por quê                quem pediu e o motivo, em uma linha
### Onde                   tela/rota · HU relacionada
### Pronto quando          [ ] Alterado conforme o "para"  [ ] QA conferiu

📈 Melhoria
### Problema ou oportunidade   dor de quem, com que frequência
### Proposta                   o que entregar
### Valor                      o que ganha quem usa; um número, se der
### Decisão do PO              [ ] Aprovada para agora → Tarefa planejada (Planejada, Responsável e data)
                               [ ] Backlog do produto → Status Backlog
                               [ ] Não vai fazer → Descartado, motivo em uma linha
```

### Título
Padrão único para todos os produtos (PO, 07/12/2026): `[Produto Fase] Natureza · Título`, ex. `[Franquias V0] Bug · Arte do material personalizável não aceita JPG`. Natureza é `Bug`, `Ajuste` ou `Melhoria`. Sem código próprio (B-xx, M-xx): o ID DEL-xx do Notion já identifica a task. O título diz o problema ou a mudança, não a solução.

**Tarefa planejada (referência, é do TL):** `## 🎯 O que precisa ser feito` e `## ✅ Aceite` (CAs e "suíte existente sem regressão").
