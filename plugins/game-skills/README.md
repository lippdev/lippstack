# Game development

Choose a skill for the problem you can observe. For example, if a quick tap disappears, start with `input-systems`. If the action happens on time but looks weak, try `game-feel`.

| Area | Skills |
| --- | --- |
| Controls and feedback | [input-systems](skills/input-systems/SKILL.md), [game-feel](skills/game-feel/SKILL.md), [fps-shooter](skills/fps-shooter/SKILL.md) |
| Scene and presentation | [camera-systems](skills/camera-systems/SKILL.md), [game-ui-ux](skills/game-ui-ux/SKILL.md), [audio-design](skills/audio-design/SKILL.md) |
| World and simulation | [game-ai](skills/game-ai/SKILL.md), [level-design](skills/level-design/SKILL.md), [physics-tuning](skills/physics-tuning/SKILL.md) |
| Profiling | [performance-optimization](skills/performance-optimization/SKILL.md) |
| Unreal Engine | [unreal-cpp-gameplay](skills/unreal-cpp-gameplay/SKILL.md), [unreal-enhanced-input](skills/unreal-enhanced-input/SKILL.md), [unreal-behavior-trees](skills/unreal-behavior-trees/SKILL.md), [unreal-packaging](skills/unreal-packaging/SKILL.md) |

## Install this pack

From the repository root, register the local marketplace once in the CLI you use.

```bash
codex plugin marketplace add .
codex plugin add game-skills@lippstack
```

```bash
claude plugin marketplace add .
claude plugin install game-skills@lippstack
```

Restart the session. Try `$game-skills:game-ai` in Codex or `/game-skills:game-ai` in Claude Code. Tell the agent which engine, version and scene to examine. The audio guide covers sound design and mixing. Generating audio requires a separate tool.

## Source and updates

The 14 directories are unmodified copies from [awesome-gamedev-agent-skills at 1963ef1](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/1963ef1e45628f2e7ade9acf23ef5f2cb09c0c74/skills). Copyright 2026 Abhishek Barali and the awesome-gamedev-agent-skills contributors. Each directory also carries the upstream [license](skills/game-ai/LICENSE) and [notice](skills/game-ai/NOTICE) for standalone installations. Other skills named in upstream guidance are optional and may be outside this selection.

To update, review a specific upstream commit. Copy `fps-shooter` from `skills/genres`, the four Unreal directories from `skills/unreal`, and the remaining directories from `skills/disciplines`. Keep all references and assets. Copy the upstream LICENSE and NOTICE into each skill, update the revision here, bump the plugin version in both manifests and run the repository checks.
