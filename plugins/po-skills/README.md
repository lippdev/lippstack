# po-skills

Skills for the product side of the work: from idea to spec to plan.

| Skill | What it does |
| :- | :- |
| `brainstorming` | Reads the project and asks about open decisions. It can build a standalone script with obvious defaults, show a small change for approval in chat, or compare approaches and write a design in `docs/specs/`. Can open a local visual companion (on `localhost`) to compare mockups. |
| `writing-plans` | Turns an approved design into a plan of small tasks, each with files, names and tests, plus Decision Briefs and `shortcut:` debt tags that link to `ponytail-debt`, saved to `docs/plans/`. |
| `jira-stories` | Writes stories with Gherkin acceptance criteria from an epic, PRD or idea, in the project's own style, and creates them in Jira under the epic once you approve. |
| `release-notes` | Reads the Jira issues finished in a sprint, version or date range and writes two versions (team and business), then publishes to Confluence once you approve. |
| `hu-ca-notion` | Writes epics, user stories and acceptance criteria in the PO's format, first in the repo or the product spreadsheet, then takes them to Notion (Epics, Discovery, and Delivery for bugs, adjustments and improvements). Reads and compares first; writes to Notion only after you say yes. Text is in Portuguese. |

`jira-stories` and `release-notes` need the Atlassian connector. They never create or publish anything before you say yes.

## Install

```
/plugin install po-skills --marketplace lippdev/lippstack
```

## Where they come from

`jira-stories` and `release-notes` are ours. `brainstorming` and `writing-plans` are adapted from [obra/superpowers](https://github.com/obra/superpowers) @ `522986d` (v7.1.0) (MIT, Jesse Vincent; the license sits in each skill folder), enriched with YC forcing questions and Ponytail debt integration. We left out the rest of Superpowers on purpose, including its start-of-session hook that makes Claude load a skill before every answer.

Because the rest is gone, these copies are edited:

- `brainstorming` calls `writing-plans` by its portable name or as `po-skills:writing-plans` in Claude Code. It can also write the plan itself if that skill is unavailable.
- Specs go to `docs/specs/` and plans to `docs/plans/`. The commit examples name each file to keep unrelated staged changes out.
- The worktree note is removed, and the end of `writing-plans` describes the two ways to run the plan (subagent-driven or in this session) inline instead of calling `subagent-driven-development` and `executing-plans`.
- `brainstorming` includes YC forcing questions (10-star, narrowest wedge, desperate specificity, elimination).
- `brainstorming` has its own `description`: upstream's says it must run before any creative work, which here would claim every coding request; ours triggers on design talk or a feature with no spec, and stays out of small fixes.
- `writing-plans` formats Decision Briefs and annotates intentional shortcuts with `shortcut:` comments for `ponytail-debt`.

So `scripts/sync-vendor.sh` does not touch them. To take a newer upstream version, copy it by hand and redo the edits above.
