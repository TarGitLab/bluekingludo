# BlueKing Gaming Hub — upgrade / deployment guide

## What's new
- Responsive game catalogue and persistent game sidebar based on your supplied design.
- Ludo moved to `/games/ludo`. The home page `/` is now the games hub.
- Seven catalogue entries: Ludo is playable; Chess, Checkers, Solitaire, Mines,
  Tic Tac Toe and Connect 4 are labelled Coming soon.
- Filtering, dashboard wallet connection, live Ludo ranking preview, back/forward
  navigation and ongoing Ludo session preservation.
- Registry-driven routes, shared theme and card components; Ludo UI, client and
  engine relocated into an isolated game module.
- The supplied reference artwork is used for the purple dashboard, with illustrative statistics only when the explicit preview flag is enabled.
- Ludo and leaderboard have redesigned banners, board, player and ranking cards, while wallet, swap, rules, history, funding, settlement, results and notification dialogs share the same theme.
- Existing Base network modes, wallet, swap/Builder Code functionality, leaderboard,
  original escrow ABI, Solidity contracts, verification code and database schema retained.

The architecture is an incremental migration, not a generic multi-game escrow.
Read ARCHITECTURE.md before implementing additional game engines or paid games.

## Local setup

1. Extract the complete ZIP into a **new** directory.
2. Install Node.js 22.13 or later (Node 24 recommended).
3. Run `npm ci`.
4. For a local free-play preview, copy `.env.example` to `.env`.
   For an actual deployment, use your existing trusted server .env instead.
5. Run `npm run dev` and open http://localhost:3000.
6. Use `npm run build` then `npm run start` to test production.

The distributable excludes the original .env, SQLite database (including
WAL/SHM files), node_modules, and Next build output. Your original ZIP was not
modified. Keep backups of the original .env and the entire .data folder.
The example config starts with Mainnet disabled and blank secret placeholders.

## Existing AWS / PM2 deployment

- Back up your running server's source, .env and .data (stop the application or
  use SQLite's supported backup mechanism for a consistent database snapshot).
- Extract the new source to a fresh release directory; install dependencies.
- Copy in the trusted configuration and database backup privately.
- Test in staging before replacing production. Preserve your existing fee wallet,
  escrow addresses, RPC endpoints, swap configuration, builder code and
  oracle configuration. Public NEXT_PUBLIC_ variables are inlined at build time.
- Run `npm run build` in the new directory. Restart PM2 using its existing
  process configuration pointing to the new directory; keep your existing
  Nginx/HTTPS setup. No database migration or contract deployment is required
  for this UI upgrade. Roll back if verification or matchmaking fails.

## Verification performed

| Check | Result |
|---|---|
| Native Next.js production build | Pass |
| Registry / route / SSR platform tests | 4 passed (latest source) |
| Original frontend DOM structure test | Pass |
| Free matchmaking and leaderboard server integration | Pass |
| ESLint | 0 errors; warnings are retained |
| Browser smoke test at 1440px and 390px | Pass (no page errors; mobile had no page-level horizontal overflow) |
| Browser category filtering, wallet dialog, direct Ludo link, back navigation | Pass |
| Ludo AI practice, dice roll and retained game when switching to catalogue | Pass |
| Original unit test suite | 38 passed, 3 Mainnet runtime-reference tests failed |
| Original local Solidity contract suite | Fee-recipient/payout assertions failed |

The three Mainnet runtime failures also reproduce from the unmodified uploaded
project. The contract payout tests still expect a previous fee recipient, while
the supplied Solidity and artifact use a different recipient; these inputs were
retained unchanged. Do not bypass the verifier or assume payout correctness based
on this UI upgrade. Review the runtime reference, actual deployed bytecode and
fee wallet using your own trusted deployment configuration before enabling
real-money games. No live transaction, wallet signature, swap, deployment or
settlement was submitted during these tests. The dedicated paid integration and
Mainnet integration suites were not run.

Suggested tests before deployment:

```bash
npm run test:platform
npm run lint
npm run integration:test
npm test
npm run contract:test
npm run payment:test
npm run mainnet:test
npm run build
```

You can inspect the rendered application in the private live preview. Illustrative figures are clearly labelled, not historical production statistics.

