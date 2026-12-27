# BlueKing — Full redesigned Next.js project

Exported from the published BlueKing Gaming Hub Preview source commit:
`1a69227dd839f202973474071d0f0b85295f3f2e`.

## What's included
- Latest reference-based purple gaming dashboard and Ludo/Chess sidebar.
- Redesigned Ludo board, matchmaking, players, dice, activity and funding UI.
- Redesigned leaderboard, wallet and swap popups, game rules, history, victory, settlement and notifications.
- Original gameplay, smart contracts, server APIs, wallet/payment configuration interface, database migrations, tests and documentation.
- Responsive layout and separate UI/style modules; catalogue registry for future games.

## Installation
Requires Node.js 22.13+ (Node 24 recommended).
```sh
npm ci
cp .env.example .env
npm run dev
```
Open http://localhost:3000. Use `npm run build`, then `npm start` for a production build.

This export restores the native Next.js dev/build defaults. The original .env, keys, host identity, SQLite data, dependencies and compiled framework output are excluded. To preserve your existing production data and configuration, follow UPGRADE.md. The default example configuration does not enable Mainnet. Verify the existing escrow configuration before real-money gameplay; the published private preview is not a replacement for your live production server.

To reproduce the illustrative statistics in the private preview while developing, set NEXT_PUBLIC_BLUEKING_REFERENCE_PREVIEW=true. Leave this false on production unless intentionally showing explicitly labelled example figures.

Chess and the other additional game entries remain Coming Soon; only Ludo is playable. The community link remains unconfigured.

## Export verification
- Native Next.js production build: passed with the example configuration copied to .env.
- Platform/UI tests: 4 passed, plus the UI structure checks.
- Integration tests: matchmaking, room authorization, server dice, private rooms, and leaderboard scoring passed.
- See UPGRADE.md for inherited real-money verification limitations. No live payment or smart-contract deployment was attempted for this export.
