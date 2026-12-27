# BlueKing

A modular gaming hub on Base with a Next.js App Router frontend. Ludo is the live game; other games are planned. Existing matchmaking, free practice, wallet, swap and server-validated escrow flows are retained.

## Run the project

Install Node.js 22.13 or later (Node 24 recommended), then:

```sh
npm ci
cp .env.example .env    # local preview only; use your trusted server configuration for deployment
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000. Native production uses `npm run build` and
`npm run start -- --hostname 127.0.0.1`. No preparation step or generated client
assets are required. The plain scripts also accept all native Next.js options.
This standalone ZIP is configured for native Next.js and Node.js/SQLite (for local use or AWS/PM2). The optional Cloudflare adapter source is retained for maintainers, but its hosted Site identity and credentials are intentionally excluded. The published preview is managed separately. See [NATIVE-NEXT-MIGRATION.md](NATIVE-NEXT-MIGRATION.md).

## Structure

- `/`: game catalogue and dashboard.
- `/games/ludo`: the existing playable Ludo game.
- `/leaderboard`: existing Ludo paid-match leaderboard.
- `src/platform/`: shared navigation, dashboard and session modules.
- `src/games/registry.js`: single game catalogue and launch configuration.
- `src/games/ludo/`: Ludo UI, rules and client controllers.
- `src/features/`, `src/server/`: retained payment, wallet, swap and backend services.
- `src/styles/reference-dashboard.css`: dashboard design.
- `src/styles/interior-theme.css`, `ludo-page.css`, `leaderboard-page.css`, `feature-dialogs.css`: independently replaceable visual skins for all interior pages.
- `src/platform/ui/PageBanner.jsx`, `PanelHeading.jsx`, `HubIcon.jsx`: reusable UI components.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the module map and how to add a game.
See [UPGRADE.md](UPGRADE.md) for deployment and verification notes.

## Reference preview statistics

The private preview displays clearly labelled illustrative figures and sample top players to match the supplied design. For a local design preview only, set `NEXT_PUBLIC_BLUEKING_REFERENCE_PREVIEW=true` in your .env and restart/rebuild. The default is false, so the production catalogue does not present example figures as real data. Actual leaderboard rows always come from the server; Chess and other catalogue entries are placeholders.

## Configuration and security

Configure the existing deployed escrows in the project-root `.env` (or
`.env.local` for local overrides). Browser-safe addresses, chain IDs, wallet RPC
URLs, explorer URLs and scoring parameters use `NEXT_PUBLIC_BLUEKING_*`.
Next.js statically inlines these direct references when building, so restart
development or rebuild production after public settings change. Do not place
an oracle private key or private RPC credentials in a
`NEXT_PUBLIC_` variable. See [ENVIRONMENT.md](ENVIRONMENT.md). The website has no contract
deployment/setup screen or endpoint. Testnet remains a game mode; Free Play never
requests token transfers. Mainnet admission remains fail-closed unless the server
verifies deployed bytecode, oracle, fee, token and chain. Mainnet is disabled by
default. Paid players prove wallet ownership and use their own room sessions;
no site-owner login is required.

Oracle signing keys must only be installed in the trusted server environment.
The ZIP intentionally contains empty secret placeholders. No live escrow
transactions are needed to run the automated tests.

## Tests

```sh
npm run lint
npm test
npm run integration:test
npm run contract:test
npm run payment:test
npm run mainnet:test
```

Payment tests use disposable local EVMs and mock tokens, not real transfers.
