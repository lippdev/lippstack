# Lippstack

[![CI](https://github.com/lippdev/lippstack/actions/workflows/ci.yml/badge.svg)](https://github.com/lippdev/lippstack/actions/workflows/ci.yml)

Lippstack brings 34 skills for product, design, engineering and game development to Codex and Claude Code. Use one skill for a specific task or combine them to take a project from a user report to a tested change and release notes.

[Install for Codex](#start-with-codex) · [Claude Code](#claude-code) · [Other agents](#other-agents) · [Lipp Code for T3 Code](#lipp-code-for-t3-code)

![Software delivery from issue triage through planning, implementation and regression testing to a PR and release notes](docs/images/software-factory.png)

## What you can work on

| Work | Start with | What you can deliver |
| --- | --- | --- |
| [Software factory](#the-software-factory) | A feature request or a reproducible bug | A scoped change, regression tests and a reviewable PR |
| [Project memory](#project-memory) | A correction or a design decision | A local Markdown note you can recall and check in a later session |
| [Open source](#open-source-maintenance) | Issues, contributor reports and failing checks | A triage list, a minimal reproduction and a proposed fix |
| [Product and research](#product-work) | Feedback or a decision with several options | A comparison, a small experiment and an agreed plan |
| [Documentation](#documentation-and-release-notes) | Requirements, a code change or a sprint export | Acceptance criteria, a tested guide and release notes for two audiences |
| [Design and accessibility](#a-ui-workflow) | A screen, a gesture or a usability problem | A prototype tested with long labels, keyboard navigation and reduced motion |
| [Game development](#game-development) | A mechanic or a performance problem | A playtest plan, frame measurements and engine-specific changes |

## The software factory

Imagine **Atlas**, a fictional open-source catalog. Someone reports that opening an item and going back clears their filters. Here is how a maintainer could split the work. Each row produces something the next person can check.

| Stage | What to ask | Evidence to keep |
| --- | --- | --- |
| Triage | Use `investigate` to reproduce the report on the current version. Compare Back, refresh and a new tab. | The shortest failing sequence, the version and the first place state is lost. |
| Plan | Use `brainstorming` to decide which actions should preserve filters. Use `writing-plans` once the behavior is agreed. | A rule such as “Back restores the selected filters. Clear removes them.” |
| Build | Ask the coding agent to add a failing test, then fix the state restoration. Keep the change small. | The test before and after the fix, plus the diff. |
| Verify | Ask `qa` to repeat the original steps and check keyboard navigation, empty results and Clear. | A regression test and a list of checks that still need a device or browser. |
| Release | Review the diff and explicitly request `ship` when ready to open a PR. Draft release notes from the merged work. | A PR with test evidence and a short explanation of what changed for users. |

You can run these steps in one conversation. For separate roles, [Lipp Code](#lipp-code-for-t3-code) keeps the main conversation, decisions and deliveries together.

## Project memory

After fixing Atlas, you might want the next reviewer to remember why Back and Clear behave differently. Ask [Brainmaxxing](plugins/eng-skills/README.md#brainmaxxing) to save that rule. In a later session, ask it to check a change against the decision.

```text
$eng-skills:brainmaxxing brain Save the decision that Back restores filters so people can keep browsing. Only Clear resets them.
$eng-skills:brainmaxxing review Check the navigation diff against our saved filter decision.
```

In Claude Code, use `/eng-skills:brainmaxxing`. The skill runs only when requested. Its Markdown notes live outside the checkout. It does not scan chat history. [Captain memory](integrations/t3-code/README.md#optional-captain-memory) uses a separate vault and starts off.

## Lipp Code for T3 Code

[Lipp Code](integrations/t3-code/README.md) is an optional desktop frontend for macOS and Windows. A **captain** is the main chat of a native T3 group. A **product** is a local record that links the group to a workspace, a phase and a work model.

### 1. Pick a captain and link a product

<p>
  <img src="integrations/t3-code/images/captains.png" width="24%" alt="Three fictional groups with captain portraits and their chats in the T3 sidebar">
  <img src="integrations/t3-code/images/portfolio.png" width="74%" alt="Atlas linked to the Atlas group in the Open Source workspace with the Software Factory model">
</p>

The screenshots show fictional projects in a simulated sidebar. Your portfolio starts empty. In **Capitães**, click a portrait to open the main chat or its count to browse the group. Choose **Original** to return to the native list.

In **Portfólio**, link Atlas to its T3 group. Pick a model based on the work you want to do.

| Model in the app | Example first request |
| --- | --- |
| Software Factory | Group duplicate reports and identify the smallest reproducible bug. |
| Product Management | Turn feedback into backlog items and flag missing acceptance criteria. |
| Product Lead | Compare two navigation flows and identify accessibility risks. |
| Game Studio | Plan a playtest for one mechanic on a named platform. |
| Pesquisa | Compare options against the same criteria and suggest a low-cost experiment. |
| Personalizado / Simples | Define your own roles or keep the work in one conversation. |

### 2. Assign existing chats to roles

![Atlas team with implementation and interface testing assigned to existing chats and other roles available on demand](integrations/t3-code/images/team.png)

In **Equipe**, connect **Engenharia** to the implementation chat and **QA independente** to a separate test chat. Leave other roles on **Sob demanda**. Assigning a role does not create a chat, send work or install skills.

### 3. Review a decision and track delivery

For Atlas, add “Should refresh also restore filters?” under **Decisões**. Open **Precisa de você** to review it. Record the answer, then open **Comandos → Resumir o grupo** from the captain panel. Check the destination and draft before you copy, paste and send it. The agent needs the relevant T3 tools to act.

Use **Em atividade** to see running work. Add a milestone under **Entregas** and update its stage manually. The portfolio, assignments and decisions stay on this device. Drafts can include profile notes and identifiers. Review them before sharing.

### 4. Give a captain optional project memory

Open **Memória** on the captain. Choose whether to recall decisions before a task, check constraints while planning, suggest lessons after corrections or reflect after a delivery. Review and send the activation to the main chat. Each environment, group, product and checkout gets its own vault.

For Atlas, mark the filter fix complete. Choose **Refletir sobre entrega** to draft one lesson. To record an approved decision, open **Decisões → Preparar registro na memória** and write a version safe to keep. Saving requires your consent. [See setup, privacy and revocation](integrations/t3-code/README.md#optional-captain-memory).

[Install, update or restore the original frontend](integrations/t3-code/README.md). The skill installers leave Lipp Code untouched. A custom frontend runs with T3 Code’s permissions. Review the [PolyForm Noncommercial terms](integrations/t3-code/LICENSE) before use.

## Open source maintenance

Start with a few public issues and the repository’s contribution guide. Try this request.

> Compare these reports against the current release. Group likely duplicates, keep links to the original reports and separate confirmed failures from guesses. Suggest one regression test. Leave replies and changes in draft.

For a confirmed bug, follow the [software factory example](#the-software-factory). For a documentation issue, try the reported command in a clean checkout and record the first step where the result differs. Remove private paths, tokens and account details from logs before sharing them.

## Documentation and release notes

| Document | How to prepare it |
| --- | --- |
| Decision or implementation plan | Use `brainstorming` to compare options and `writing-plans` to record the agreed files, tests and follow-up work. |
| Backlog | Use `jira-stories` to split an epic into testable stories. Use `hu-ca-notion` to review Portuguese stories and acceptance criteria against the source material. |
| README or tutorial | Ask the agent to follow the steps from a clean checkout, show the expected result and document how to undo the change. |
| Release notes | Give `release-notes` a Jira sprint or export. Review the team and business drafts and check which items were excluded. |

For Atlas, a team note might say “Added a regression test for browser history.” A user-facing note might say “Go back from an item and your filters are still selected.”

Draft from supplied material or connect the appropriate service for live data. Confirm the destination and content before publishing to Jira, Notion or Confluence.

## Product work

Should Atlas remember filters on this device or across an account? Compare both options on privacy, offline use, implementation effort and the cost of supporting shared devices. Record what is known, what is assumed and what would change the decision.

Try `$po-skills:brainstorming Compare both options and propose the smallest experiment that can tell us whether people need cross-device filters.` Once the team decides, use the [product guide](plugins/po-skills) to turn the decision into a plan or backlog.

The Claude and global multi-agent installers also select 12 [Dean Peters PM skills](https://github.com/deanpeters/Product-Manager-Skills) for discovery, prioritization, stories and stakeholder work. See the [collection license](https://github.com/deanpeters/Product-Manager-Skills/blob/main/LICENSE).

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

## Game development

For a delayed action, try `$game-skills:input-systems Trace a quick tap from input to the first visible frame.` For a stutter, try `$game-skills:performance-optimization Compare frame times in the same scene with one and six characters.`

For a playtest, record the build, platform and target frame time. Repeat the same route after each change and compare the slowest frames. Keep the input recording or replay so another tester can repeat the run.

The [game pack](plugins/game-skills) includes ten general game skills and four Unreal Engine skills from [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills). Each skill includes its Apache 2.0 license and attribution.

## Skill packs

| Pack | When to reach for it |
| --- | --- |
| [Design](plugins/design-skills) · 11 skills | Prototype UI, build motion and gestures, test layout and check frame drops. |
| [Engineering](plugins/eng-skills) · 4 skills | Trace a bug, verify behavior, recall project decisions or prepare a pull request. |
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
codex plugin add po-skills@lippstack
```

Run `codex plugin list --marketplace lippstack` to check the installation. Native plugins use names such as `$design-skills:animate`. Skills installed through `npx skills` use the short name, such as `$animate`. Pick one installation method per agent to avoid duplicates.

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

Use Node.js and the skills CLI to install the 34 local skills into a project. Replace the agent IDs as needed.

```bash
npx -y skills add . -a gemini-cli -a cursor --skill '*' -y
```

For a global install with Humanizer and the 12 PM skills, run `./setup.sh --agents gemini-cli,cursor` or `.\setup.ps1 -Agents gemini-cli,cursor`. This also runs the Claude installer when the Claude CLI is available. The mods run only in Claude Code.

## Maintenance

After pulling updates, rerun the installer you used. Check the [contributor guide](AGENTS.md) for validation commands. [The weekly sync](.github/workflows/vendor-drift.yml) refreshes the design pack through [sync-vendor.sh](scripts/sync-vendor.sh). The product guide records the adapted Superpowers version.

Maintained by [Filipe Moreira](https://filipemoreira.top). `savvy-progress` is a fork of [johnnyvizz/claude-kit](https://github.com/johnnyvizz/claude-kit/tree/main/plugins/savvy-progress) with its [MIT license](plugins/savvy-progress/LICENSE).
