#!/usr/bin/env bash
# Daily SEO blog runner for LambertWorks. Cron: 0 5 * * * (America/Mexico_City), two hours after Futzo's.
#
# Each run works in a temporary git worktree on its own blog/* branch, cut from origin/main. It never
# touches the developer's working copy or main. The script re-checks the agent's commit, pushes the
# branch and opens a PR; a human merges it.
#
# The queue and the runbook are read from origin/main, so only merged changes to them take effect.
# The tracker is committed inside each PR, which is why a new run waits while a blog PR is still open.
#
# Usage:
#   lambert-blog-daily            run the agent for the next queue item
#   lambert-blog-daily --check    pre-flight checks only (no agent, no worktree)
set -euo pipefail

MAIN_REPO="${BLOG_MAIN_REPO:-$HOME/Projects/lambert-works}"
CACHE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/lambert-blog"
STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/lambert-blog"
WORKTREE="$CACHE_DIR/worktree"
VENV="${BLOG_VENV:-$HOME/.venvs/claude-blog}"
RUNBOOK="docs/SEO-BLOG-DAILY-RUNBOOK.md"
TRACKER="docs/SEO-BLOG-TRACKER.md"
COLLECTOR="$HOME/.claude/skills/site-audit/scripts/collect.py"
MODEL="${BLOG_MODEL:-claude-sonnet-5-5}"
BUDGET_USD="${BLOG_BUDGET_USD:-15}"
MAX_OPEN_PRS="${BLOG_MAX_OPEN_PRS:-1}"
MAX_ATTEMPTS="${BLOG_MAX_ATTEMPTS:-2}"
TIME_LIMIT="${BLOG_TIME_LIMIT:-3h}"
PNPM_VERSION="9.15.5"

# Files an unattended run may change. Anything else stops the push.
ALLOWED_PATHS='^(src/(data|pages|components|routes|utils)/|src/entry-server\.jsx$|public/|scripts/prerender-blog\.js$|tests/|research/[^/]+\.md$|docs/SEO-BLOG-TRACKER\.md$)'

CHECK_ONLY=0
[[ "${1:-}" == "--check" ]] && CHECK_ONLY=1

mkdir -p "$STATE_DIR/attempts" "$CACHE_DIR/bin"
if [[ "$CHECK_ONLY" -eq 0 ]]; then
  exec >>"$STATE_DIR/$(date +%F).log" 2>&1
fi
echo "== $(date -Is) start (check_only=$CHECK_ONLY)"

# The machine-wide pnpm launcher can point to a version that is not installed, so pin one for this run.
printf '#!/bin/sh\nexec corepack pnpm@%s "$@"\n' "$PNPM_VERSION" >"$CACHE_DIR/bin/pnpm"
chmod +x "$CACHE_DIR/bin/pnpm"
NODE_BIN="$(ls -d "$HOME"/.nvm/versions/node/*/bin 2>/dev/null | tail -1 || true)"
export PATH="${BLOG_PATH_PREFIX:+$BLOG_PATH_PREFIX:}$CACHE_DIR/bin:$VENV/bin:$HOME/.local/bin:${NODE_BIN}:/home/linuxbrew/.linuxbrew/bin:/usr/local/bin:/usr/bin:/bin"

# Optional long-lived token for unattended runs (created with `claude setup-token`), kept outside the repo.
TOKEN_FILE="$HOME/.config/lambert-blog/oauth-token"
if [[ -r "$TOKEN_FILE" ]]; then
  CLAUDE_CODE_OAUTH_TOKEN="$(<"$TOKEN_FILE")"
  export CLAUDE_CODE_OAUTH_TOKEN
fi

exec 9>"$STATE_DIR/lock"
flock -n 9 || { echo "another run is active, exiting"; exit 0; }

fail() {
  echo "FAIL: $*"
  echo "$(date -Is) $*" >"$STATE_DIR/last-failure.txt"
  exit 1
}

# Print the first due PENDING item that has not used up its attempts.
next_item() {
  local id tries
  while read -r id; do
    tries="$(cat "$STATE_DIR/attempts/$id" 2>/dev/null || echo 0)"
    if [[ "$tries" -lt "$MAX_ATTEMPTS" ]]; then
      echo "$id"
      return
    fi
    echo "skipping $id: $tries attempts used (delete $STATE_DIR/attempts/$id to retry)" >&2
  done < <(git show "origin/main:$TRACKER" | awk -F'|' -v today="$(date +%F)" '
    $2 ~ /^ *Q[0-9]+ *$/ && $7 ~ /^ *PENDING *$/ {
      gsub(/ /, "", $2); gsub(/ /, "", $3)
      if ($3 <= today) print $2
    }')
}

cd "$MAIN_REPO" || fail "repo not found: $MAIN_REPO"
command -v claude >/dev/null || fail "claude CLI not in PATH"
python3 -c "import textstat, bs4" 2>/dev/null || fail "plugin Python deps missing in $VENV"
pnpm --version >/dev/null 2>&1 || fail "pnpm $PNPM_VERSION is not runnable through corepack"
gh auth status >/dev/null 2>&1 || fail "gh is not logged in; it is needed to count and open PRs"
git fetch -q origin main || fail "cannot fetch origin (ssh auth or network)"
for f in "$RUNBOOK" "$TRACKER" BRAND.md VOICE.md; do
  git cat-file -e "origin/main:$f" 2>/dev/null || fail "$f is not in origin/main yet"
done

OPEN_PRS="$(gh pr list --state open --limit 100 --json headRefName \
  --jq '[.[] | select(.headRefName | startswith("blog/"))] | length')" || fail "cannot list open PRs"
ITEM="$(next_item)"

if [[ "$CHECK_ONLY" -eq 1 ]]; then
  echo "next item: ${ITEM:-none due}; open blog PRs: $OPEN_PRS (limit $MAX_OPEN_PRS)"
  echo "pre-flight OK"
  exit 0
fi
if [[ "$OPEN_PRS" -ge "$MAX_OPEN_PRS" ]]; then
  echo "waiting: $OPEN_PRS blog PR(s) open, limit is $MAX_OPEN_PRS"
  exit 0
fi
[[ -n "$ITEM" ]] || { echo "nothing due in the queue"; exit 0; }

# A worktree left by a failed run is moved aside (never deleted) so it does not block this one.
git worktree prune
if [[ -d "$WORKTREE" ]]; then
  git worktree move "$WORKTREE" "$CACHE_DIR/failed-$(date +%F-%H%M%S)" ||
    fail "cannot clear old worktree $WORKTREE"
fi
BRANCH="blog/${ITEM,,}-$(date +%Y%m%d-%H%M%S)"
git worktree add -q -b "$BRANCH" "$WORKTREE" origin/main || fail "cannot create worktree"
cd "$WORKTREE"
echo "item $ITEM on $BRANCH"
pnpm install --frozen-lockfile >"$STATE_DIR/pnpm-install.log" 2>&1 || fail "pnpm install failed (see pnpm-install.log)"

# The user-level rtk hook rewrites shell commands to "rtk <cmd>" before the permission check,
# so every Bash rule exists in both forms.
BASH_RULES=(
  "git status:*" "git diff:*" "git log:*" "git add:*" "git commit:*" "git restore:*"
  "pnpm lint" "pnpm build" "pnpm test" "pnpm images:optimize"
  "python3:*" "uv run $COLLECTOR:*" "rg:*" "fd:*" "eza:*" "mkdir:*" "date:*"
  "cp:*" "mv:*" "curl -s -o /dev/null:*" "curl -sI:*"
)
ALLOWED_TOOLS=(Read Write Edit Glob Grep Skill Agent WebFetch WebSearch "Bash(rtk lint)")
for rule in "${BASH_RULES[@]}"; do
  ALLOWED_TOOLS+=("Bash($rule)" "Bash(rtk $rule)")
done

PROMPT="$(<"$RUNBOOK")

---

Item asignado para esta corrida: $ITEM. Fecha de hoy: $(date +%F)."

# Only agent runs count as attempts; a failed install or fetch does not.
echo $(($(cat "$STATE_DIR/attempts/$ITEM" 2>/dev/null || echo 0) + 1)) >"$STATE_DIR/attempts/$ITEM"

claude_status=0
timeout "$TIME_LIMIT" claude -p "$PROMPT" \
  --model "$MODEL" \
  --permission-mode dontAsk \
  --allowedTools "${ALLOWED_TOOLS[@]}" \
  --disallowedTools "Read(**/.env*)" \
  --max-budget-usd "$BUDGET_USD" \
  --no-session-persistence \
  --output-format json >"$STATE_DIR/last-run.json" 9>&- || claude_status=$?

# Plugin working files are git-ignored: keep a copy outside the worktree, even if the run failed.
ARCHIVE="$STATE_DIR/work/${BRANCH#blog/}"
for dir in research/blog-drafts research/blog-gates research/blog-repurpose; do
  if [[ -d "$dir" ]]; then
    mkdir -p "$ARCHIVE"
    cp -r "$dir" "$ARCHIVE/"
  fi
done

[[ "$claude_status" -eq 0 ]] || fail "claude exited with status $claude_status (worktree kept at $WORKTREE)"
[[ -z "$(git status --porcelain)" ]] || fail "agent left uncommitted changes (worktree kept at $WORKTREE)"
[[ "$(git branch --show-current)" == "$BRANCH" ]] || fail "agent left branch $BRANCH (worktree kept at $WORKTREE)"
[[ -n "$(git log origin/main..HEAD --oneline)" ]] || fail "agent finished without a commit (see last-run.json)"

# Independent checks: the agent's own report is not enough to push.
OUTSIDE="$(git diff --name-only origin/main...HEAD | rg -v "$ALLOWED_PATHS" || true)"
[[ -z "$OUTSIDE" ]] || fail "commit touches files outside the allowed scope: $OUTSIDE"
if git log origin/main..HEAD --format=%B | rg -qi 'co-authored-by|generated with'; then
  fail "commit message carries AI attribution"
fi
for step in lint build test; do
  pnpm "$step" >"$STATE_DIR/verify-$step.log" 2>&1 || fail "pnpm $step failed; not pushed (see verify-$step.log)"
done
[[ -z "$(git status --porcelain)" ]] || fail "build or tests changed tracked files; not pushed"

git push -q -u origin "$BRANCH" || fail "push failed; commit is on local branch $BRANCH"
gh pr create --base main --head "$BRANCH" --fill || fail "PR creation failed; branch $BRANCH is pushed"

cd "$MAIN_REPO"
git worktree remove "$WORKTREE" || echo "worktree kept at $WORKTREE"
echo "$(date -Is) ok $BRANCH" >"$STATE_DIR/last-success.txt"
echo "== $(date -Is) done"
