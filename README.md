# Lippstack

[![CI](https://github.com/lippdev/lippstack/actions/workflows/ci.yml/badge.svg)](https://github.com/lippdev/lippstack/actions/workflows/ci.yml)

Skills for interface design, engineering, game development and product work in Codex and Claude Code.

| Pack | When to reach for it |
| --- | --- |
| [Design](plugins/design-skills) · 11 skills | Prototype UI, build motion and gestures, test layout and check frame drops. |
| [Engineering](plugins/eng-skills) · 3 skills | Trace a bug, verify behavior or prepare a pull request. |
| [Game development](plugins/game-skills) · 14 skills | Tune controls and cameras, profile a scene, design levels or package an Unreal build. |
| [Product](plugins/po-skills) · 5 skills | Compare product decisions, plan a feature or prepare backlog and release documents. |

## Start with Codex

Use a Codex CLI with `codex plugin` available. Keep the clone on disk as the local marketplace source.

```bash
git clone https://github.com/lippdev/lippstack.git
cd lippstack
./setup.sh --codex
```

On Windows, run this from the clone in PowerShell.

```powershell
.\setup.ps1 -Codex
```

Both commands install the four local packs. Start a new session and try
`$design-skills:break-ui Test the profile card with a long name and no photo.`

For a smaller install, choose individual packs instead.

```bash
codex plugin marketplace add .
codex plugin add design-skills@lippstack
codex plugin add eng-skills@lippstack
codex plugin add game-skills@lippstack
```

Run `codex plugin list --marketplace lippstack` to check the installation. Native plugins use names such as `$design-skills:animate`. Skills installed through `npx skills` use the short name, such as `$animate`. Pick one installation method per agent to avoid duplicates.

## Game development

For a delayed action, try `$game-skills:input-systems Trace a quick tap from input to the first visible frame.` For a stutter, try `$game-skills:performance-optimization Compare frame times in the same scene with one and six characters.`

The [game pack](plugins/game-skills) includes ten general game skills and four Unreal Engine skills from [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills). Each skill includes its Apache 2.0 license and attribution.

## A UI workflow

Suppose you are adding filters to a results page. Pick the skill that fits the next decision. You can start at any row.

| Task | Example request in Codex |
| --- | --- |
| Compare options | `$design-skills:prototype Show a filter drawer and an inline version using our existing controls.` |
| Build the gesture | `$design-skills:gestures Make the drawer follow the finger and allow reversing a swipe.` |
| Add motion | `$design-skills:animate Animate the active filter chip and respect reduced motion.` |
| Test the layout | `$design-skills:break-ui Try long labels, zero results and a narrow screen.` |
| Diagnose a stutter | `$design-skills:animation-performance Find why the drawer drops frames while results load.` |
| Verify behavior | `$eng-skills:qa Check keyboard navigation, clearing filters and restoring them after refresh.` |
| Prepare a PR | `$eng-skills:ship Run the project checks and open a PR for the filter drawer.` |

The nine [Emil Kowalski skills](https://github.com/emilkowalski/skills) also include `apple-design`, `choreograph` for coordinated motion, `remove-animations` for unnecessary effects and `review-animations` for a focused review.

The design pack adds [Hallmark](https://github.com/nutlope/hallmark) for new pages and [Unslop UI](https://github.com/felipebasurto/unslop-ui) for cleanup. Version 2 covers copy, visuals, layout, interactions and charts. Ask for “only the copy” to limit edits or use `--plan` to preview them.

Request `prototype`, `review-animations`, `unslop-ui` and `ship` explicitly. For a bug, start with `$eng-skills:investigate` to reproduce it and find the cause.

## Claude Code

Run `./setup.sh` on macOS or Linux, or `.\setup.ps1` in Windows PowerShell. Reload plugins with `/reload-plugins` or restart Claude. Try `/design-skills:break-ui` followed by a component name.

The full installer includes the four packs, the five mods below, [Humanizer](https://github.com/blader/humanizer) and the [PM collection](#product-work). It also installs `hookify`, `claude-md-management`, `session-report` and `playwright` from [Anthropic](https://github.com/anthropics/claude-plugins-official), and enables the built-in `cc-plugin-you-should-know`.

| Claude Code mod | What it adds |
| --- | --- |
| [guardrails](plugins/guardrails) | Checks destructive commands. Use `/freeze src/components` to confine edits to one folder. |
| [done-ping](plugins/done-ping) | Sends a notification when a long task finishes or needs input. |
| [where-line](plugins/where-line) | Shows the project, branch, model and context usage below the prompt. |
| [stage-bar](plugins/stage-bar) | Shows completed task stages above the prompt. |
| [savvy-progress](plugins/savvy-progress) | Shows agent activity and plan quota in `/agents-info`. |

### Or by hand

Register the marketplace once. Run only the install lines you want.

```bash
claude plugin marketplace add .
claude plugin install design-skills@lippstack
claude plugin install eng-skills@lippstack
claude plugin install game-skills@lippstack
claude plugin install po-skills@lippstack
claude plugin install guardrails@lippstack
claude plugin install done-ping@lippstack
claude plugin install where-line@lippstack
claude plugin install stage-bar@lippstack
claude plugin install savvy-progress@lippstack
claude plugin install humanizer@lippstack
```

[Video Editor Skills](https://github.com/appariciojunior/video-editor-skills) for DaVinci Resolve Studio is opt-in. Review its CC BY-NC 4.0 license before installing with `claude plugin install video-editor-skills@lippstack`.

## Other agents

Use Node.js and the skills CLI to install the 33 local skills into a project. Replace the agent IDs as needed.

```bash
npx -y skills add . -a gemini-cli -a cursor --skill '*' -y
```

For a global install with Humanizer and the 12 PM skills, run `./setup.sh --agents gemini-cli,cursor` or `.\setup.ps1 -Agents gemini-cli,cursor`. This also runs the Claude installer when the Claude CLI is available. The mods run only in Claude Code.

## T3 Code desktop (optional)

[Install Lipp Code and set up your first group](integrations/t3-code/README.md). Pick a main conversation for each group, assign existing chats to roles and review pending decisions in a local portfolio.

[![Portfolio with a fictional product linked to a T3 Code group](integrations/t3-code/images/portfolio.png)](integrations/t3-code/README.md)

This unofficial frontend for macOS and Windows runs with T3 Code’s permissions. The skill installers leave it untouched. Review the [PolyForm Noncommercial terms](integrations/t3-code/LICENSE) before use.

## Product work

Use `brainstorming` when the product decision is open and `writing-plans` when you need a testable plan for an agreed design. For backlog or release work, choose by destination in the [product guide](plugins/po-skills). It includes Jira, Confluence and Portuguese acceptance criteria for Notion. Drafting a document does not publish it.

The Claude and global multi-agent installers also select 12 [Dean Peters PM skills](https://github.com/deanpeters/Product-Manager-Skills) for discovery, prioritization, stories and stakeholder work. See the [collection license](https://github.com/deanpeters/Product-Manager-Skills/blob/main/LICENSE).

## Maintenance

After pulling updates, rerun the installer you used. Check the [contributor guide](AGENTS.md) for validation commands. [The weekly sync](.github/workflows/vendor-drift.yml) refreshes the design pack through [sync-vendor.sh](scripts/sync-vendor.sh). The product guide records the adapted Superpowers version.

Maintained by [Filipe Moreira](https://filipemoreira.top). `savvy-progress` is a fork of [johnnyvizz/claude-kit](https://github.com/johnnyvizz/claude-kit/tree/main/plugins/savvy-progress) with its [MIT license](plugins/savvy-progress/LICENSE).
