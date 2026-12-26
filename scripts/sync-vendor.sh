#!/usr/bin/env bash
# Refreshes the third-party skills copied into plugins/design-skills from upstream.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
dest="$root/plugins/design-skills/skills"
readme="$root/plugins/design-skills/README.md"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
staged="$tmp/skills"
mkdir -p "$staged"

# repo, path of the skill inside it, skill name here
sync() {
  local repo="$tmp/repos/$1" sha
  if [ ! -d "$repo" ]; then
    mkdir -p "$repo"
    git clone -q --depth 1 "https://github.com/$1.git" "$repo"
  fi
  cp -R "$repo/$2" "$staged/$3"
  cp "$repo/LICENSE" "$staged/$3/LICENSE"
  sha="$(git -C "$repo" rev-parse --short=7 HEAD)"
  printf '%s %s %s\n' "$3" "$1" "$sha" >> "$tmp/revisions"
}

sync emilkowalski/skills skills/apple-design apple-design
sync emilkowalski/skills skills/review-animations review-animations
sync emilkowalski/skills skills/break-ui break-ui
sync emilkowalski/skills skills/prototype prototype
sync emilkowalski/skills skills/animation-performance animation-performance
sync emilkowalski/skills skills/animate animate
sync emilkowalski/skills skills/choreograph choreograph
sync emilkowalski/skills skills/gestures gestures
sync emilkowalski/skills skills/remove-animations remove-animations
sync nutlope/hallmark skills/hallmark hallmark
sync felipebasurto/unslop-ui skills/unslop-ui unslop-ui

# Keep the explicit invocation restriction for agents that ignore the Claude flag.
node - "$staged" <<'NODE'
const fs = require('fs');
const path = require('path');
const dest = process.argv[2];
for (const name of ['prototype', 'review-animations', 'unslop-ui']) {
  const file = path.join(dest, name, 'SKILL.md');
  let text = fs.readFileSync(file, 'utf8');
  if (name === 'unslop-ui') {
    // Upstream v2 treats a bare link as permission to edit every screen.
    const trigger = /Use when asked to clean up,.*?as a final pass once you finish building or restyling a screen\./;
    const target = /^1\. \*\*Find the target\.\*\* .+$/m;
    const plan = '**If the user wants to see the plan first**';
    if (!trigger.test(text) || !target.test(text) || !text.includes(plan)) {
      throw new Error(`Review the invocation, scope and plan instructions in ${file}`);
    }
    text = text.replace(trigger, 'Only runs when explicitly requested.');
    if (!text.includes('disable-model-invocation: true')) text = text.replace(/^(description: .*)$/m, '$1\ndisable-model-invocation: true');
    text = text.replace(target, '1. **Find the target.** Run only on explicit request. A link alone is not a request. Use the screen, file, folder or component the user named. Otherwise use the UI files changed in this conversation, or ask if there are none. Cover the whole project only if asked. Respect limits such as "only the copy" or "leave behavior alone".');
    text = text.replace(plan, '**If the user asks for `--plan` or wants to see the plan first**');
  }
  text = text.replace(/^(description: )(.+)$/m, (_, prefix, value) => {
    if (/only runs when explicitly/i.test(value)) return prefix + value;
    const sentence = ' Only runs when explicitly requested.';
    return prefix + (value.endsWith('"') ? value.slice(0, -1) + sentence + '"' : value + sentence);
  });
  if (!/^description: .*only runs when explicitly/im.test(text)) throw new Error(`Missing explicit invocation description in ${file}`);
  fs.writeFileSync(file, text);

  const openaiFile = path.join(dest, name, 'agents', 'openai.yaml');
  if (!fs.existsSync(openaiFile)) {
    fs.mkdirSync(path.dirname(openaiFile), { recursive: true });
    fs.writeFileSync(openaiFile, 'policy:\n  allow_implicit_invocation: false\n');
  } else {
    let yaml = fs.readFileSync(openaiFile, 'utf8');
    yaml = yaml.replace(/^(\s*allow_implicit_invocation:\s*)true\b/m, '$1false');
    if (!/^\s*allow_implicit_invocation:\s*false\b/m.test(yaml)) throw new Error(`Missing allow_implicit_invocation: false in ${openaiFile}`);
    fs.writeFileSync(openaiFile, yaml);
  }
}
for (const name of ['animate', 'gestures']) {
  const file = path.join(dest, name, 'SKILL.md');
  let text = fs.readFileSync(file, 'utf8');
  text = text.replace('stop and read `../pick-ui-library/SKILL.md` to pick one', 'use `pick-ui-library` if installed, or choose an accessible established library yourself');
  text = text.replace('When unsure, read `../pick-ui-library/SKILL.md`.', 'When unsure, use `pick-ui-library` if installed, or evaluate accessible libraries yourself.');
  if (text.includes('`../pick-ui-library/SKILL.md`')) throw new Error(`Unexpected missing skill reference in ${file}`);
  fs.writeFileSync(file, text);
}
NODE

# An upstream commit can change a skill we don't ship. Compare the copies
# after applying our portability edits, including the license and file modes.
changed=false
while read -r name repo sha; do
  if [ -d "$dest/$name" ]; then
    result=0
    git diff --no-index --quiet -- "$dest/$name" "$staged/$name" || result=$?
    case "$result" in
      0) echo "$name is current"; continue ;;
      1) ;;
      *) exit "$result" ;;
    esac
  fi
  rm -rf "${dest:?}/${name:?}"
  mv "$staged/$name" "$dest/$name"
  perl -pi -e 's/\@ `[0-9a-f]{7,}`/\@ `'"$sha"'`/ if /^\| `\Q'"$name"'\E` \|/' "$readme"
  echo "$name <- $repo @ $sha"
  changed=true
done < "$tmp/revisions"

if "$changed"; then
  echo "Bump design-skills in its plugin.json and in .claude-plugin/marketplace.json."
fi
