#!/usr/bin/env bash
# Stop hook: blocks Claude from finishing while typecheck, lint, domain tests,
# theme contrast tests or the "no hex colors outside src/theme" rule fail.
# On a second consecutive block (stop_hook_active=true) it reports but lets
# Claude stop, so it can ask the user instead of looping forever
# (e.g. when a fix would require changing a test).

cd "$CLAUDE_PROJECT_DIR" || exit 0

input="$(cat)"
already_blocked=false
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  already_blocked=true
fi

report=""
fail=0

run_check() {
  local name="$1"; shift
  local out
  if ! out="$("$@" 2>&1)"; then
    fail=1
    report+=$'\n'"✗ ${name}"$'\n'"$(printf '%s' "$out" | tail -40)"$'\n'
  fi
}

run_check "TypeScript (tsc --noEmit)" npx tsc --noEmit
run_check "Lint (expo lint)" npx expo lint
run_check "Domain tests (npm run test:domain)" npm run --silent test:domain
run_check "Theme contrast tests (npm run test:theme)" npm run --silent test:theme

hex="$(grep -rnE '#[0-9a-fA-F]{3,8}([^0-9a-zA-Z_]|$)' src \
  --include='*.ts' --include='*.tsx' --include='*.js' --include='*.jsx' --include='*.css' \
  --exclude-dir=theme 2>/dev/null)"
if [ -n "$hex" ]; then
  fail=1
  report+=$'\n'"✗ Hex colors outside src/theme/ (use theme tokens):"$'\n'"${hex}"$'\n'
fi

if [ "$fail" -eq 0 ]; then
  exit 0
fi

if [ "$already_blocked" = true ]; then
  echo "Verification still failing after a fix attempt. Stop and ask the user (do not edit tests to make them pass without consent):${report}" >&2
  exit 0
fi

echo "Verification failed. Fix the issues below before finishing. Do NOT modify tests just to make them pass unless the user agreed.${report}" >&2
exit 2
