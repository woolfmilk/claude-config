#!/usr/bin/env bash
# Installs this Claude config on a new Mac/Linux computer.
#   gh repo clone <user>/claude-config /tmp/claude-config && bash /tmp/claude-config/install.sh
set -euo pipefail
CLAUDE="$HOME/.claude"
URL="$(git -C "$(dirname "$0")" remote get-url origin)"
mkdir -p "$CLAUDE"

if [ -d "$CLAUDE/.git" ]; then
  echo "Already installed: pulling latest..."
  git -C "$CLAUDE" pull --ff-only
else
  BACKUP="$CLAUDE/backup-before-sync-$(date +%Y%m%d-%H%M%S)"
  for f in settings.json CLAUDE.md; do
    if [ -f "$CLAUDE/$f" ]; then mkdir -p "$BACKUP"; cp "$CLAUDE/$f" "$BACKUP/"; echo "Backed up $f to $BACKUP"; fi
  done
  git -C "$CLAUDE" init -q
  git -C "$CLAUDE" remote add origin "$URL"
  git -C "$CLAUDE" fetch -q origin
  git -C "$CLAUDE" checkout -f -B main origin/main
  git -C "$CLAUDE" branch --set-upstream-to=origin/main main
fi

[ -d "$CLAUDE/skills/img2threejs" ] || git clone -q https://github.com/img2threejs/img2threejs.git "$CLAUDE/skills/img2threejs"

for m in mattpocock/skills mksglu/context-mode anthropics/claude-plugins-official artemnovitckii/claude-animation-skills heygen-com/hyperframes; do
  claude plugin marketplace add "$m" || true
done
for p in context-mode@context-mode animation-skills@claude-animation-skills hyperframes@hyperframes; do
  claude plugin install "$p" || true
done
echo "Done. Restart Claude to load everything."
