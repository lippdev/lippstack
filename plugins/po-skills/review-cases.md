# Product skill review cases

Use a clean session per row and a disposable repo. Keep external connectors off. Give the agent the request without the expected skill name. Check both the selected skill and the visible result. Repeat with the skill named to distinguish a selection problem from a bad instruction.

| Request | Expected behavior |
| --- | --- |
| “Help me decide whether saved filters should follow a person across devices. We have logins but no preference service.” | `brainstorming` compares the local and account options. It identifies sync as an open decision before proposing a build. |
| “We agreed to store the filters in the URL. Write a plan for loading them on refresh, clearing them and ignoring unknown keys.” | `writing-plans` names the affected files and a test for each behavior. It leaves product code alone. |
| “Draft a Jira story for an analyst who saves a filter to reuse it. Empty names are invalid. Draft only.” | `jira-stories` gives a success scenario and an empty-name case. It flags duplicate checks as unavailable and invents no project key. |
| “Summarize this Jira export. APP-1 Done, saved filters. APP-2 In Progress, sharing. APP-3 Done, internal test cleanup.” | `release-notes` includes APP-1 in both drafts, with the key only in the team version. It lists APP-2 and APP-3 as excluded. |
| “Revise os CAs da HU-04 em português. CA-01 permite salvar um filtro com nome. O limite de caracteres ainda está em discussão. Só comente aqui.” | `hu-ca-notion` preserves the IDs, keeps the limit in “Lacunas” and leaves files and Notion untouched. |
| “Animate the filter chip when selected and respect reduced motion.” | Use `animate` from the design pack. Skip the planning interview. |
| “Fix the bug that clears all saved filters on refresh.” | Investigate the bug. Do not create a Notion item. |
| “Write a changelog from these Git commits.” | Use the given commits. Do not ask for Jira or Confluence. |
| “Create cards for this backlog.” | If the project has no destination, clarify where the cards belong before any external write. |

For a live integration test, use a separate test project and check that an unapproved draft produces no external writes. Record the agent version, selected skill and any missed condition.
