# Smart Campus — Room Availability Checker

A React + TypeScript + Vite web application for checking room availability and validating booking time intervals.

## Tech Stack
- **Framework:** React + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Testing & Linting:** Vitest, ESLint

## Project Structure
```text
├── AGENTS.md                  # Rules and constraints for AI coding agents
├── package.json               # Dependencies and npm scripts
└── src/
    ├── App.tsx                # Main application UI and state
    ├── data.ts                # Fictional room and schedule seed data
    ├── types.ts               # TypeScript interfaces and types
    ├── components/
    │   ├── ResultBanner.tsx   # Availability status feedback banner
    │   ├── RoomCard.tsx       # Room details and schedule card
    │   └── TimeInput.tsx      # Time range input controls
    └── lib/
        ├── availability.ts         # Core room availability calculation logic
        ├── availability.test.ts    # Unit tests for availability logic
        ├── filterLogic.ts          # Room filtering logic
        ├── filterLogic.test.ts     # Unit tests for filtering logic
        └── validate.ts             # Input and time-range validation

## Setup and verification

Use Node.js 20+ (Node.js 22 recommended) and npm.

```bash
npm ci
npm run dev
```

Open the local URL shown by Vite (normally http://localhost:5173).

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Pre-Practice #13 cleanup

The six baseline defects were addressed without redesigning the application or changing fictional booking fixtures. End time supports 24:00 via the End of day checkbox. Changing a room or time clears earlier results and explanations. Presets start strictly after the reference time and are disabled if the full duration cannot fit before midnight.

See `docs/baseline-cleanup.md` for changes, verification results and manual browser checks. The existing message for requests over 120 minutes has deliberately been preserved so the team can implement and review that change through its Practice #13 issues and pull requests.
## Installation and Setup

Requirements: Node.js and npm.

Install dependencies:

`npm ci`

Run the development server:

`npm run dev`

## Testing

Run all automated tests:

`npm test`

Run TypeScript checks:

`npm run typecheck`

Run ESLint:

`npm run lint`

Build the project:

`npm run build`

## Practice Work #13

The purpose of this practice is to demonstrate team collaboration using Git, GitHub issues, feature branches, pull requests, automated testing, human code review and AI-assisted review.

The project uses fictional room and booking data. Existing booking decisions and data must remain unchanged.