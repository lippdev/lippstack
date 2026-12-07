# Planilha de backlog (fonte de verdade)

Uma planilha por produto: `Backlog_<Produto>.xlsx`, no repo do produto. Tudo nasce aqui (ou na spec do repo) e só depois vai para o Notion. Modelo tirado das planilhas da Previdência Icatu e da Franquia BeSt (07/12/2026).

## Abas, nesta ordem

| Aba | O que tem |
|---|---|
| **Visão geral** | Título, PO, data da fase, uma frase do que a fase entrega e "Em números" (itens no backlog, na fase, Must da fase, a definir…). **Os números são fórmulas** sobre a aba Backlog, nunca digitados |
| **Entregas da \<fase\>** (uma aba por fase) | `# · Épico (ou Bloco) · O que entrega · Itens · Must · IDs na aba Backlog · O que pode travar · Status · Histórias (doc)` |
| **Decisões** (obrigatória) | `# · Ponto de decisão · O que já se sabe · Status (Decidido / Em aberto / Sem efeito) · Resposta do PO (com a data) · Próximo passo · Itens do backlog` |
| **Backlog** | Uma linha por item (colunas abaixo) |
| **Riscos** | "Como os dados chegam hoje" (canal, o que traz, frequência) e o registro: `ID (R01) · Risco · O que acontece se ocorrer · Impacto · Probabilidade · Criticidade · Mitigação · Itens do backlog · Status (Aberto / Fechado)` |
| **Cronograma** | Marcos (`Marco · Data · Observação`) e próximos passos |

Abas de modelo de um tema (ex.: "CRM — modelo") são opcionais e ficam depois de Decisões.

## Aba Backlog: colunas

| Coluna | Regra |
|---|---|
| **ID** | `BKL-001`, sequencial, nunca reaproveitado nem renumerado |
| **Épico** | Épico do produto (agrupamento de negócio) |
| **Item** | Nome curto, como aparece na tela ou na conversa |
| **Descrição** | O que o item faz, em 1 a 3 frases |
| **Fase** | Lista fechada, com os nomes que o PO definiu para o produto (pergunte; não assuma `V0`/`V1` nem `Fase 1`/`Fase 2`), mais `A definir`, `Backlog` e `Fora do escopo` |
| **Prioridade** | Item com fase: MoSCoW (`Must`, `Should`, `Could`). Item em `Backlog` ou `A definir`: `Fora do escopo atual`. Item que não vai ser feito (Fase `Fora do escopo`): `Won't` |
| **Depende de** | IDs `BKL-xxx` que existem na aba |
| **Critério de aceite** | `CA-xx, CA-yy`. **Todo item da fase atual tem CA** |
| **Origem** | `Tipo (dd/mm/aaaa)`: `Reunião (21/10/2026)`, `PO (13/11/2026)`, `Protótipo`, `Documentação`, `Painel atual`, `Chamado (30/11/2026)`. Sem primeiro nome solto ("Filipe") |
| **Observações** | Histórico de decisões do item, uma por linha, a mais nova embaixo: `PO, 23/11/2026: …`. Diga o que a nova substitui |
| **Bloco** / **Épico da fase** | Bloco de entrega da fase (é o que liga o item à aba "Entregas") |

## Regras ao mexer

1. **Item novo:** próxima linha, próximo ID; confira que as fórmulas da Visão geral e das abas de entrega cobrem a linha nova (intervalo até o fim da tabela, não até um número fixo).
2. **Mudou a regra:** atualize o CA na spec do repo, registre a decisão em Observações (e em Decisões, se for decisão de escopo) e só então leve ao Notion.
3. **Saiu da fase:** mude a Fase e escreva em Observações a data e o motivo. Não apague a linha.
4. **Depois de qualquer mudança:** rode o que o projeto usa para gerar a versão em HTML (ex.: `python3 scripts/build-backlog-html.py`), se existir.
5. **Conferência rápida** antes de entregar: IDs únicos; "Depende de" só com IDs existentes; todo item da fase atual com CA; fórmulas cobrindo a última linha.

## Decididas pelo PO (07/12/2026)

- **Status não fica na planilha.** O andamento vive só no Notion (Discovery e Delivery). A planilha diz o que é e em que fase entra; o Notion diz em que pé está.
- **Nome das fases:** o PO define em cada produto. A skill pergunta e usa os nomes que a planilha do produto já tem.
- **A aba Decisões é obrigatória.** Tudo o que ficar em aberto entra nela, com quem decide e o próximo passo; quando fechar, vira "Decidido" com a resposta e a data, e a regra desce para o CA.
- **Prioridade de quem não entra agora:** `Fora do escopo atual`, não `Won't`. `Won't` fica só para o que não vai ser feito. Quando o item ganhar uma fase, recebe o MoSCoW.
