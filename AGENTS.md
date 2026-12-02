# AGENTS.md

## Project
Smart Campus room availability checker; fictional data only, fixed current time.
Stack: React + TypeScript + Vite + Vitest.

## Structure
- src/lib/validate.ts: time and overlap rules
- src/lib/filterLogic.ts: capacity and equipment filtering
- src/data.ts, src/types.ts: fictional rooms and types
- src/components/, src/App.tsx: UI

## Constraints
Preserve AC1–AC6. No backend, login, database, payments or booking creation.
No secrets, API keys, or environment variables.
No external deployments, hosting, or outbound network calls.
AC1: reject start >= end and past requests (start must be after now).
AC2: maximum 120 minutes (exactly 120 is allowed).
AC3: blocked room is rejected.
AC4: overlap rejected; touching endpoints are allowed.
AC5: do not mutate booking data. AC6: keep clear responsive UI feedback.

## Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns.
No Singleton, Factory or class hierarchies. Do not mutate booking fixtures.
Do not add features or redesign the UI.

## Verification
Run: npx vitest run
Run: npm run typecheck
Tests must pass BEFORE proposing acceptance. Add focused regression tests; never weaken or delete existing assertions.
Report changed files, rationale and test evidence.