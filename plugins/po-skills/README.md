# Product skills

Use the pack when a decision, a plan or a document is the deliverable. For a defined UI change, go straight to [design](../design-skills). For a reproducible bug, start with [investigate](../eng-skills/skills/investigate/SKILL.md).

| If you need to… | Use | Expected result |
| --- | --- | --- |
| Decide whether to save filters per device or per account | [brainstorming](skills/brainstorming/SKILL.md) | Compare the trade-offs. Approve a small change in chat or a design in `docs/specs/`. |
| Plan an approved change | [writing-plans](skills/writing-plans/SKILL.md) | A plan in `docs/plans/` with files, tests, decisions and follow-up work. |
| Split an epic for Jira | [jira-stories](skills/jira-stories/SKILL.md) | A draft with acceptance scenarios. Check for duplicates before creating issues. |
| Summarize a Jira sprint or export | [release-notes](skills/release-notes/SKILL.md) | Team and business drafts with a list of excluded items. |
| Review Portuguese HUs and CAs or compare a backlog with Notion | [hu-ca-notion](skills/hu-ca-notion/SKILL.md) | Checkable criteria and open questions. The repo or spreadsheet remains the source of truth. |

## Drafts and publishing

You can draft in chat with pasted requirements or issue data. A live lookup needs the corresponding connector. Confirm the target and changes before writing to Jira, Confluence or Notion. A request for a draft ends with the draft.

[Review cases](review-cases.md) cover the five skills, missing connectors and requests that should stay outside this pack.

## Install

Both [installers](../../README.md) include these five skills. To add just this pack after registering the marketplace, run `codex plugin add po-skills@lippstack` or `claude plugin install po-skills@lippstack`.

The full Claude and global multi-agent installers also include 12 [Dean Peters PM skills](https://github.com/deanpeters/Product-Manager-Skills). Use them when the task is discovery, prioritization or story splitting. The local skills can work without them.

## Sources

Lippstack maintains `jira-stories`, `release-notes` and `hu-ca-notion`. We adapted `brainstorming` and `writing-plans` from [obra/superpowers](https://github.com/obra/superpowers/tree/522986d) @ `522986d` (v7.1.0). Each folder retains Jesse Vincent's MIT license.

When updating these two skills, keep the narrow triggers, YC scoping questions, local document paths and path-specific commits. Keep a single-agent option for implementation and review. The design sync does not update this pack.
