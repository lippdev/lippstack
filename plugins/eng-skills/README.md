# Engineering skills

| Skill | When to use it |
| --- | --- |
| [investigate](skills/investigate/SKILL.md) | Reproduce a failure and verify its cause before changing code. |
| [qa](skills/qa/SKILL.md) | Check a UI, API, CLI or worker and cover each confirmed bug with a regression test. |
| [ship](skills/ship/SKILL.md) | Explicitly request project checks, documentation review, commits and a pull request. |
| [brainmaxxing](skills/brainmaxxing/SKILL.md) | Explicitly recall, draft or save project lessons across sessions. |

The [guardrails](../guardrails) mod provides `freeze` and `careful` in Claude Code.

## Brainmaxxing

Start with a correction. Ask for a draft, save the useful part and recall it in a new session in the same checkout.

```text
$eng-skills:brainmaxxing reflect What did we learn about restoring filters? Draft only.
$eng-skills:brainmaxxing brain Save the decision that Back restores filters and Clear removes them.
$eng-skills:brainmaxxing brain What did we decide about filters?
```

Use `/eng-skills:brainmaxxing` in Claude Code. A portable install uses the short name `brainmaxxing`. Choose a mode after the skill name.

| Mode | What it does |
| --- | --- |
| `brain` | List or recall notes. Save a specific lesson when asked. |
| `reflect` | Draft a reusable lesson or suggest a regression check from the current session. |
| `ruminate` | Compare selected, redacted excerpts for recurring corrections. You choose what to keep. |
| `meditate` | Audit notes for stale advice, duplicates and contradictions. Review proposed changes before applying them. |
| `plan` | Use saved decisions to draft phases and checks. For a full implementation plan in the repository, use [writing-plans](../po-skills/skills/writing-plans/SKILL.md). |
| `review` | Check a diff or plan against the requirements and relevant notes. Report findings without editing the target. |

### Storage and privacy

- The [helper](skills/brainmaxxing/scripts/vault.mjs) needs Node.js and permission to write in your home directory. Without them the skill can draft in chat. Reading an empty vault creates nothing.
- Notes are plain Markdown under `~/.lippstack/brainmaxxing/<checkout-key>/`. Ask for the vault path to open it in Obsidian. The key uses the checkout path and the file identity of its `.git` directory or worktree file. A new clone or a move opens a separate vault. Outside Git, start in the same project directory each time.
- The live index lists topics like `[[decisions/filter-history]]`. Choose neutral filenames. Reading a note puts its contents in the agent's context. Keep secrets and private identifiers out of both filenames and text. The files are local and unencrypted.
- Removing the plugin or project leaves the notes in place. Before moving a checkout, ask for the vault path so you can find the old notes. If a write was interrupted, inspect the affected `.writing` file and the note before retrying.
- This adaptation adds no session hooks, transcript collection or automatic skill edits. It does not share memory with Lipp Code or other machines.

Adapted from [Lauren Tan's Brainmaxxing](https://github.com/poteto/brainmaxxing/tree/ec4d8e43dee639d6f5d94aed3ca16af7b298ecfc) under the [MIT license](skills/brainmaxxing/LICENSE). The six workflows share one entry point so they also work in agents with existing `plan` or `review` commands. The [16 starter questions](skills/brainmaxxing/references/principles.md) are optional.

## Install

Both [Lippstack installers](../../README.md#start-with-codex) include this pack. After registering the marketplace, you can also install it with `codex plugin add eng-skills@lippstack` or `claude plugin install eng-skills@lippstack`.

To copy only Brainmaxxing into a project, run `npx -y skills add lippdev/lippstack --skill brainmaxxing` and select your agent. Use one installation method per agent.
