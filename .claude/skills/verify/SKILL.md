---
name: verify
description: Run the workspace checks required by AGENTS.md (lint, type-check, test, build, and smoke for API changes) and report the results. Use before finishing a code change.
argument-hint: "[base branch]"
---

# Verify the workspace

Run each check from the repository root, in this order. Keep going after a failure so the report covers every check, but don't run `pnpm smoke` if `pnpm build` failed.

1. `pnpm lint`
2. `pnpm type-check`
3. `pnpm test`
4. `pnpm build`

## Smoke test for API changes

Check whether the change touches the API. List the changed files, then look for paths under `apps/server/`, `packages/domain/`, `packages/database/` or `smoke-test.mjs`.

1. Uncommitted changes: `git status --porcelain`.
2. Commits on the current branch, compared with the branch it started from. Pick the base in this order:
   - a base branch the user named, for example `/verify develop` or a stacked branch
   - the remote's default branch: `git symbolic-ref --quiet --short refs/remotes/origin/HEAD`
   - a local `main` or `master` branch, whichever exists

   Then run `git diff --name-only <base>...HEAD`. If you're on the base branch itself, or no base exists, use the uncommitted changes alone and say so in the report.

If it does, check whether a test API is already running at `SMOKE_API_URL` (default `http://localhost:8000/api/v1`) by requesting `<base>/health`.

- If it responds, run `pnpm smoke`. If `SMOKE_API_URL` is set, it must be the full API base including `/api/v1`.
- If nothing responds, don't start a server yourself, because it might connect to a real database. Report that smoke was skipped and tell the user to start a server against a disposable database and run `pnpm smoke`.

## Report

Give a short table with each check and whether it passed, failed or was skipped. For each failure, quote the relevant error lines and name the file and line. Don't claim the change is verified unless every applicable check passed.
