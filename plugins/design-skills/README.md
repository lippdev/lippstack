# design-skills

Third-party design skills, copied here so they install with the rest of lippstack.

| Skill | Source | What it does |
| :- | :- | :- |
| `apple-design` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/apple-design) @ `82d613b` | Apple's approach to interface design and physical motion, for the web: springs, gestures, sheets, materials, type. |
| `review-animations` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/review-animations) @ `82d613b` | Reviews motion code against a high bar. Flags by default; approval is earned. |
| `break-ui` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/break-ui) @ `82d613b` | Feeds a component worst-case data (long names, empty lists, huge numbers, emoji) behind a toggle and reports what broke, with fixes. |
| `prototype` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/prototype) @ `82d613b` | Builds several genuinely different versions of a UI piece behind a live picker so you choose one. Only runs when called by name. |
| `animation-performance` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/animation-performance) @ `82d613b` | Finds why an animation drops frames and fixes it: composite-only properties, CSS vs WAAPI vs rAF, Framer Motion's accelerated path, React re-renders per frame, `will-change`. |
| `animate` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/animate) @ `82d613b` | Builds one animation in the order that decides whether it feels right: should it move at all, purpose, easing, duration, origin. The other motion skills hand easing and timing to it. |
| `choreograph` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/choreograph) @ `82d613b` | Coordinates several elements moving together: order, overlap, stagger and what stays still, so a group reads as one motion. |
| `gestures` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/gestures) @ `82d613b` | Drag, swipe and sheet interactions that follow the finger 1:1 and can be caught mid-animation. Defaults to Base UI Drawer for drawers. |
| `remove-animations` | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/main/skills/remove-animations) @ `82d613b` | Finds motion the interface doesn't need (keyboard actions, high-frequency surfaces, decoration) and deletes it. Only subtracts. |
| `hallmark` | [nutlope/hallmark](https://github.com/nutlope/hallmark) @ `04977e1` (2.0.0) | Pushes generated pages away from the generic AI look: a fixed floor of rules, a dealt theme, and a lint script (`sloplint`, needs Node) that must pass before it hands back. Builds from the real product when it can capture it. Verbs `audit` and `redesign`. |
| `unslop-ui` | [felipebasurto/unslop-ui](https://github.com/felipebasurto/unslop-ui) @ `073666a` | Cleans up UI copy, visuals, layout, interactions and charts on request. Use `--plan` to see the changes first. |

## Install

After registering the [marketplace](../../README.md), use `codex plugin add design-skills@lippstack` or `claude plugin install design-skills@lippstack`.

`hallmark` generates images only if you set `TOGETHER_API_KEY`; without it, it uses stand-ins. All are MIT licensed; each skill folder keeps its original `LICENSE`.

Run `scripts/sync-vendor.sh` from the repo root to check for updates. When a bundled skill or its license changes, the script refreshes the copy and records its source commit in the table. Bump the plugin and marketplace versions when you commit an update.

The sync preserves explicit invocation for `prototype`, `review-animations` and `unslop-ui` in both Codex and Claude Code. For `unslop-ui`, a link alone does not trigger edits. If you omit the target, it uses the UI files changed in the conversation or asks which files to edit.

References to `pick-ui-library` include a fallback when it is not installed. Some skills mention other optional skills that are not copied here.
