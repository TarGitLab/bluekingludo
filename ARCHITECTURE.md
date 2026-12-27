# BlueKing platform architecture

BlueKing is a Next.js App Router gaming hub. The catalogue at `/` and the
Ludo route at `/games/ludo` use the same mounted shell. The leaderboard is
available at `/leaderboard`. The existing Ludo controller and escrow contracts
remain the authority for Ludo matches; no other game has payment access.

## Directory map

```text
src/
  app/                        Thin Next.js page routes and API handlers
    (game)/                   Persistent platform layout
      page.jsx                Game catalogue (/)
      games/[slug]/page.jsx   Registry-validated game route
      leaderboard/            Rankings
    api/                      Existing room, escrow and swap API routes
  platform/
    catalog/                  Hero, game cards, categories, wallet/rank panels
    layout/                   Game sidebar
    navigation/               Registry-driven routing, history, view visibility
    session/                  Existing browser session shared by Ludo services
  games/
    registry.js               Catalogue metadata and launch status
    views.jsx                 Register playable game views
    client-registry.js        Optional legacy controller loaders
    ludo/
      LudoView.jsx             Ludo entry component
      ui/                     Ludo board, matchmaking, funding, match status
      domain/engine.js         Pure Ludo rules
      client/                 Game lifecycle, board rendering and pawn animation
  components/
    GameShell.jsx              Persistent composition of shared UI and games
    GameClient.jsx             Browser controller bootstrap
    layout/                   Header, network switch, wallet button, footer
    feedback/                 Modals, toast and settlement/result UI
    leaderboard/              Existing paid Ludo leaderboard
    swap/                     Existing Uniswap modal
  features/
    wallet/                   Wallet discovery and chain switching
    payments/                 Ludo escrow client and settlement checks
    swap/                     Existing swap client
    leaderboard/              Rankings data and Ludo-specific actions
  domain/
    game/modes.js              Existing chain-mode policy
    payments/                 ABI, signatures, scoring, network policy
    swap/                     Attribution and swap policy
  server/                     Existing Ludo room, escrow, leaderboard and swap services
  config/                     Existing validated environment configuration
  styles/
    theme.css                 Hub design tokens (colors, layout, radii)
    platform.css              All hub component styles and responsive layout
    ...                       Existing Ludo, wallet, modal and payment styles
public/games/                 Catalogue art from the supplied design reference
contracts/                    Unchanged deployed-contract source
artifacts/                    Unchanged contract ABI and bytecode profiles
```

## Change only what you need

| Task | File or folder |
|---|---|
| Colors, shadows and spacing | `src/styles/theme.css` |
| Dashboard layout | `src/platform/catalog/CatalogView.jsx`, `src/styles/platform.css` |
| Sidebar | `src/platform/layout/Sidebar.jsx` |
| Game card layout and image | `src/platform/catalog/GameCard.jsx`, `GameArtwork.jsx` |
| Add/remove a game or category | `src/games/registry.js` |
| Register playable game UI | `src/games/views.jsx` |
| Route visibility and browser history | `src/platform/navigation/` |
| Add a separate game controller | `src/games/client-registry.js` |
| Header and branding | `src/components/layout/` |
| Ludo rules, board or controls | `src/games/ludo/` |
| Wallet or swap | `src/features/wallet/`, `src/features/swap/` |
| Leaderboard | `src/components/leaderboard/`, `src/features/leaderboard/` |
| Payment logic | `src/features/payments/`, `src/server/payments/` |
| Chain and server configuration | `.env`, `src/config/` |

## Add a game (example: Chess)

1. Create `src/games/chess/` with your own `domain/`, `ui/`, `client/` and tests.
2. The Chess entry already exists as `planned` in the catalogue. When the
   complete game is ready, change its `status` to `live`, give it a unique
   `viewId: "chessView"`, `page: "chess"`, `players`, and `modes: ["free"]`.
   Its public route will automatically be `/games/chess`.
3. Export a view with that ID and start it hidden:
   ```jsx
   export default function ChessView() {
     return <section id="chessView" hidden>{/* Your implemented board */}</section>;
   }
   ```
   Import it into `src/games/views.jsx` and map `chess: ChessView`.
4. React-managed games can use their own isolated state and effects. For a
   DOM controller, add a loader in `client-registry.js`, and ensure it boots
   once. Listen for `blueking:navigation` (`event.detail.page`) to pause
   view-specific rendering when hidden. Keep authoritative multiplayer state
   alive across navigation; remove event listeners when appropriate.
5. Give the game independent storage keys, rules, authenticated API endpoints,
   game IDs and database records. Do not send Chess moves to the Ludo room API.
   Do not reuse Ludo's escrow/signatures/settlement for another game: they
   authorize the existing Ludo lifecycle, not a generic games platform.
6. Replace the reference sprite crop with a dedicated image by setting
   `artwork: { src: "/games/chess.webp" }`. The sidebar, category filters,
   cards and route metadata are derived from the registry.
7. Ensure rules/history, network selection and rankings are scoped to the
   active game before exposing additional game modes. Add game-specific
   tests and verify deep links, mobile layout, back/forward navigation and
   match persistence.

## Important compatibility boundaries

The existing Ludo browser controller still initializes the shared wallet,
network menu, swap, ranking, feedback and catalogue navigation. Those original
integration points and DOM IDs remain intentional so that the existing paid
match flow is not rewritten or silently altered. The registry and shell are
extensible, but the session object, leaderboard and paid backend remain Ludo
specific. To add paid games later, first extract shared wallet/network services
from the Ludo integration and implement separately authorized room, escrow,
ranking and settlement per game. Never weaken bytecode checks or funding gates.

The dashboard shows real Ludo rankings from the same API as the leaderboard.
Catalogue counts are derived from the registry. Planned game cards are not
playable and neither player counts nor rewards are invented.

## Run and deploy

Use Node 22.13+ (24 recommended), `npm ci`, then `npm run dev`.
For production use `npm run build` and `npm run start`. The supplied private
.env and database are deliberately not packaged. Copy your existing trusted
server .env and .data back into the fresh project before deployment; back them up
first. Do not expose the environment or database in Git.

See [UPGRADE.md](UPGRADE.md) for test status and the rollout checklist.

### Interior page design

The reference dashboard retains its original skin in `src/styles/reference-dashboard.css`. Interior screens use the same palette via `src/styles/interior-theme.css`, reusable `PageBanner` and `PanelHeading` components in `src/platform/ui/`, and isolated feature styles:

- `src/styles/ludo-page.css`: matchmaking, board frame, player status, dice, mobile positioning, and funding overlay.
- `src/styles/leaderboard-page.css`: statistics, table, empty-state presentation and points allocation.
- `src/styles/feature-dialogs.css`: wallet, rules, history, swap, settlement, results and notifications.

When adding a game, use the registry, shared banner, icon and panel styles, then add its own scoped layout stylesheet. The interactive controllers still own match state, ranking data and payment verification; UI skins must not override status semantics or modify the board coordinates.
