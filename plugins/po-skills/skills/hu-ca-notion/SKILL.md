---
name: hu-ca-notion
description: Write or review Portuguese user stories (HU), acceptance criteria (CA) and epics in the team's backlog format. Use for “revisar HUs e CAs”, “subir no Notion” or comparing the product spreadsheet with Notion. Skip Jira tickets, code fixes and general UI changes. Confirm each write separately.
argument-hint: "[épico, tema, US ou ajuste]"
---

# HUs, CAs e Notion

For a review or a draft in chat, use the supplied material. Write in
Portuguese and list missing decisions under “Lacunas”. A review needs
no Notion connection and authorizes no changes to files or pages.

## Regra de ouro: a skill sugere, o PO decide

Esta skill **não faz nada por conta própria**. Nem arquivo, nem planilha, nem Notion.
- Só escreva ou altere algo depois que o PO pedir aquele passo, nesta conversa. "Escreve as HUs" não é "sobe no Notion".
- Antes de cada escrita, mostre o que vai mudar e espere o "pode".
- Nunca crie opção de campo, banco, página-modelo, épico, fase ou ID sem pedido.
- Onde o padrão não está fechado (lista abaixo), **pergunte** ao PO, mostre como o produto já faz (lendo o que existe) e **sugira** 2 ou 3 opções baseadas nisso. O PO escolhe e monta.

**Ask only about fields needed for the current step.**
1. Épicos: quantos, um por fase ou por pilar, nome e formato do corpo.
2. Nome das fases (`V0`/`V1` ou `Fase 1`/`Fase 2`…) e qual opção do campo Fase usar.
3. Prefixo do título das tasks (produto e fase) e se o produto usa códigos (B-xx, M-xx).
4. Natureza em caso de dúvida (Bug, Ajuste ou Melhoria): dê a sua leitura e peça confirmação.
5. Prioridade e Responsável: ficam vazios, a menos que o PO diga o valor. Status: o template já define o inicial (ex.: Aguardando Dev), e a skill não o muda depois sem pedido.
6. Corpo da task: se as tasks existentes do produto usam outro modelo que o do template, mostre e pergunte qual seguir.

If a required field is missing, ask before writing. Never invent a default.

A fonte de verdade é sempre o **repo ou a planilha** do produto. O Notion só recebe o que já está lá, e às vezes serve para consultar o que já existe. Nunca escreva primeiro no Notion e nunca deixe o Notion com algo que o repo não tem.

Ordem de sempre: **Épico → HUs e CAs (Trilha de Discovery) → Trilha de Delivery.**

## 1. No repo (fonte de verdade)

Duas peças: a **planilha de backlog** (itens BKL, fase, prioridade, CAs, riscos, decisões) e a **spec** em Markdown (épicos, US com cenários e o texto dos CAs). Abas, colunas e regras da planilha em [references/planilha.md](references/planilha.md).

### Épico
Esta versão da skill **não define o formato do épico nem o nome das fases**. Pergunte ao PO como ele quer, mostre 1 ou 2 épicos já existentes do mesmo produto (repo ou Notion, só leitura) e sugira com base neles.

### História de usuário
```
#### US-xx · Título no infinitivo (BKL-…)
**Como** [perfil], **quero** [ação], **para que** [benefício].

- **Cenário:** [nome curto]
  - **Dado** [contexto]
  - **E** [mais contexto, se precisar]
  - **Quando** [uma ação só]
  - **Então** [um resultado só]
- **Critérios:** CA-xx, CA-yy.
  - CA-xx [regra completa e testável] (PO, dd/mm/aaaa)
```
Regras:
- **Cenários:** um só Quando e um só Então por cenário. Mensagens da tela vão **entre aspas, exatamente como no protótipo**.
- **CA:** a lista de CAs é o checklist de homologação. Cada CA é testável sozinho e diz o texto, a regra e o caso de borda.
- **Datas:** toda decisão no CA leva a data absoluta e quem decidiu: "(PO, 23/11/2026)", "(reunião de 04/11/2026)". Quando a regra muda, escreva o que ela substitui: "substitui o modelo de 12/11/2026".
- **IDs:** US, CA, BKL e R nunca mudam nem são reaproveitados. O que sai da fase vai para o fim, marcado como backlog, com a data e o motivo.
- **Lacunas:** o que não foi confirmado vira pergunta numa seção ❓ Lacunas, nunca suposição dentro do CA.

## 2. No Notion (espelho)

Antes de escrever: leia a página atual, compare com o repo e mostre ao PO o que vai mudar. **Só escreva no Notion com o "pode subir" do PO** nesta conversa. Detalhe dos bancos, campos e modelos em [references/notion.md](references/notion.md).

| Banco | Uma página por | Quem cria |
|---|---|---|
| [DB] Produtos (Principal) | Produto (PRD-x) | PO |
| [DB] Épicos (Principal) | Épico | PO |
| [DB] Trilha de Discovery | **Tema**, juntando várias US (ex.: "Nova franquia e sócios" tem US-03, 28, 12 e 16) | PO |
| [DB] Trilha de Delivery | Task | **Tarefa planejada: Tech Lead.** O PO cria só 🐞 Bug, 📈 Melhoria e 🩹 Ajuste |

- **Cenários Dado/Quando/Então ficam só no repo.** No Notion vão a US (uma linha cada) e os CAs em checklist.
- **Ligações:** Produto ↔ Épicos; Épico ↔ Discovery; Discovery ↔ Delivery; Delivery ↔ Épico.
- **Status:** quem move é o PO ou o dev. Não mude status sem ser pedido.

## 3. Ao terminar

- Diga o que mudou no repo e no Notion, com o link de cada página.
- Diga o que ficou diferente entre os dois, se ficou algo.
- Registre a decisão onde o projeto pede (o `CLAUDE.md` do repo diz onde).
