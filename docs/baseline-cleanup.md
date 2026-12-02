# Smart Campus — baseline cleanup

This is the corrected starting point for Practice #13, not evidence of completed GitHub collaboration.

| Defect | Change |
|---|---|
| Fractional candidate minutes | `availability.ts` now requires integer start/end values. |
| Stale availability or explanation | `App.tsx` clears feedback on room, start, end or reference-time changes, presets and reset. Invalid checks clear earlier explanations. |
| Inconsistent mock explanation | `explainAvailability.ts` checks status/reason consistency, relevant interval bounds and known reason codes; invalid inputs fall back safely. Prefix-based mapping prevents booking-title keywords from overriding the actual reason. |
| 24:00 | `validate.ts` permits midnight only as an end value; `TimeInput.tsx` offers an end-of-day checkbox and displays 24:00. All end-time parsing uses the same rule. |
| Presets starting at now | `getNextPreset` starts at the next quarter-hour strictly after now. Presets that cannot fit today are disabled rather than shortened. |
| Redundant nested ZIP | Removed and added archive/generated/secrets exclusions to `.gitignore`. |

## Verification performed

- Strict TypeScript compilation of the dependency-free production modules (types, data, availability, validate, filterLogic, explainAvailability; six source files total) succeeded.
- TypeScript transpilation/syntax check of all 16 non-declaration TS/TSX files succeeded. This is not a full application typecheck.
- All 65 synchronous test cases (43 original and 22 added) passed in a temporary Node.js assertion compatibility harness using the actual test source and TypeScript transpilation. This was **not** an actual Vitest run. The harness implemented only the assertion methods used by the supplied test files.
- Original `src/data.ts`, `src/lib/filterLogic.ts`, `package.json` and `package-lock.json` matched the original ZIP byte-for-byte.
- Existing 121-minute rejection message was kept unchanged for Practice #13.
- `npm ci --offline --ignore-scripts --no-audit --no-fund` failed because dependencies were absent from the npm cache (ENOTCACHED). No external network call or deployment was attempted. Actual Vitest, full TypeScript check, ESLint, Vite build and browser UI remain unverified in this environment.

## Local checks to complete

Run `npm ci`, `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` on a machine with access to npm. Start `npm run dev` and verify the following in a browser:

1. Choose Lecture Hall A, reference 09:00, start 11:00, end 12:00. Check availability, then Explain availability. Change each time field or selected room separately; previous result and explanation must disappear. Recheck after each change.
2. Clear the current-time input and check: an understandable error appears rather than silently substituting the real clock.
3. Choose Lecture Hall A, reference 09:00, start 22:00, tick End of day (24:00), and check. The interval is 120 minutes, available; the explanation shows 24:00.
4. Set reference 09:00 and click Next 60 min. Expected start 09:15, end 10:15. This only sets times; it does not guarantee room availability.
5. Set reference 21:59 and click Next 120 min. Expected 22:00–24:00. Set reference 23:00; Next 60/90/120 min must be disabled.
6. Set reference 09:00, choose Lecture Hall A, start 11:00, end 13:01. The original 121-minute rejection message must remain. Save its screenshot before implementing Practice #13's feedback change on a separate branch.
7. Verify the form at desktop and narrow/mobile widths.

No actual GitHub issues, commits, approvals, or PRs have been created by this cleanup.
