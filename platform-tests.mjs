import { test } from "node:test";
import assert from "node:assert/strict";
import { GAMES, CATEGORIES, gamePath, liveGames } from "./src/games/registry.js";
import { platformRoutes, pageForPath, routeForPage, playableGame } from "./src/platform/navigation/routes.js";
import { renderGameShell } from "./scripts/render-game-shell.mjs";

test("registry has unique safe game ids, valid categories and unique live views", () => {
  assert.equal(new Set(GAMES.map(g => g.id)).size, GAMES.length);
  assert.ok(GAMES.every(g => /^[a-z0-9-]+$/.test(g.id) && CATEGORIES.includes(g.category)));
  const live = liveGames();
  assert.equal(new Set(live.map(g => g.viewId)).size, live.length);
  assert.equal(new Set(platformRoutes().map(r => r.page)).size, platformRoutes().length);
  for (const game of live) assert.ok(game.viewId);
});

test("catalog, direct links and legacy play alias resolve correctly", () => {
  assert.equal(pageForPath("/"), "catalog");
  assert.equal(pageForPath("/leaderboard"), "leaderboard");
  assert.equal(pageForPath("/games/ludo/"), "play");
  assert.equal(routeForPage("play").path, "/games/ludo");
  assert.equal(playableGame("ludo").id, "ludo");
  for (const game of GAMES.filter(g => g.status !== "live")) {
    assert.equal(playableGame(game.id), null);
    assert.equal(pageForPath(gamePath(game)), "catalog");
  }
});

test("SSR dashboard renders cards, filters, live game and unique DOM IDs", async () => {
  const html = await renderGameShell();
  assert.equal((html.match(/data-game-category=/g) || []).length, GAMES.length);
  assert.equal((html.match(/data-catalog-filter=/g) || []).length, CATEGORIES.length);
  assert.match(html, /id="catalogView"/);
  assert.match(html, /id="playView" hidden/);
  assert.match(html, /id="leaderboardView" hidden/);
  assert.match(html, /href="\/games\/ludo"/);
  for (const game of GAMES.filter(g => g.status !== "live")) {
    assert.ok(!html.includes('href="' + gamePath(game) + '"'));
  }
  const sidebar = html.match(/<aside class="hub-sidebar"[\s\S]*?<\/aside>/)?.[0] || "";
  assert.match(sidebar, /All Games/);
  assert.match(sidebar, /Ludo/);
  assert.match(sidebar, /Chess/);
  for (const name of ["Checkers", "Solitaire", "Mines", "Tic Tac Toe", "Connect 4"]) assert.ok(!sidebar.includes(name));
  assert.ok(!html.includes("125K+"), "Demo data must be off by default");
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, "Persistent views must not share DOM IDs");
});


test("interior pages preserve interactive controls and use the shared platform design", async () => {
  const html = await renderGameShell();
  assert.match(html, /platform-page-banner ludo-page-banner/);
  assert.match(html, /platform-page-banner leaderboard-head/);
  assert.match(html, /platform-panel-heading/);
  assert.match(html, /rank-split-track/);
  for (const id of ["board", "dice", "rollBtn", "findMatch", "practice", "players", "lobbyBox", "fundingGate", "rankRows", "rankState", "refreshLeaderboard", "rankWallet", "modal", "swapDialog", "resultDialog", "settlementDialog"]) {
    assert.equal(html.split('id="' + id + '"').length - 1, 1, id + " must stay unique");
  }
});
