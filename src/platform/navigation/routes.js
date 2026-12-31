import { getGame, gamePath, liveGames } from "../../games/registry.js";

export const platformRoutes = () => [
  { page: "catalog", path: "/", viewId: "catalogView", title: "BlueKing — Games on Base" },
  ...liveGames().map((game) => ({ page: game.page || game.id, path: gamePath(game), viewId: game.viewId, title: game.name + " — BlueKing" })),
  { page: "check-in", path: "/check-in", viewId: "checkInView", title: "Daily Check-In — BlueKing" },
  { page: "leaderboard", path: "/leaderboard", viewId: "leaderboardView", title: "Leaderboard — BlueKing" },
];

export function routeForPage(page) {
  return platformRoutes().find((route) => route.page === page || route.path === page) || platformRoutes()[0];
}

export function pageForPath(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return platformRoutes().find((route) => route.path === path)?.page || "catalog";
}

export function playableGame(slug) {
  const game = getGame(slug);
  return game?.status === "live" ? game : null;
}
