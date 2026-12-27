import { sessionState } from "../../platform/session/state.js";
import {
  $,
  el,
  request,
  closeNetworkMenu,
  selectNetworkMode,
} from "../../games/ludo/client/controller.js";
import { openWalletModal } from "../wallet/controller.js";
import { paymentNetwork } from "../../domain/payments/networks.js";

import { currentPage, routePage, initNavigation } from "../../platform/navigation/controller.js";
import { renderCatalogRankings } from "../../platform/catalog/controller.js";

let rankingRequest = 0;
async function loadLeaderboard() {
  const rankMode =
      sessionState.mode === "mainnet" && $("rankScope") ? "mainnet" : "testnet",
    rankNet = paymentNetwork(rankMode);
  if ($("rankScope"))
    $("rankScope").textContent = rankNet.network + " · All-time top 100";
  if ($("rankTitle"))
    $("rankTitle").textContent =
      (rankMode === "mainnet" ? "Mainnet" : "Testnet") + " rankings";
  $("rankPlay").textContent =
    "Play " + (rankMode === "mainnet" ? "Mainnet" : "Testnet") + " match";
  if ($("rankExplanation"))
    $("rankExplanation").textContent =
      "Ranked paid matches only on " +
      rankNet.network +
      ". Every 1 " +
      rankNet.currency +
      " of the 5% platform fee creates 100 points.";
  const sequence = ++rankingRequest,
    rows = $("rankRows"),
    state = $("rankState");
  $("refreshLeaderboard").disabled = true;
  state.hidden = false;
  state.textContent = "Loading rankings…";
  rows.replaceChildren();
  renderCatalogRankings({ network: rankNet.network, loading: true });
  try {
    const response = await request(
      "/api/leaderboard?mode=" +
        rankMode +
        (sessionState.wallet
          ? "&wallet=" + encodeURIComponent(sessionState.wallet)
          : ""),
    );
    if (sequence !== rankingRequest) return;
    renderCatalogRankings({ network: rankNet.network, players: response.players });
    $("myRank").textContent = response.me ? "#" + response.me.rank : "Unranked";
    $("myPoints").textContent = (response.me?.points || 0).toLocaleString();
    $("myWins").textContent =
      (response.me?.wins || 0).toLocaleString() +
      " / " +
      (response.me?.losses || 0).toLocaleString();
    for (const item of response.players) {
      const row = el("tr", item.me ? "you-row" : "");
      const rank = el("td");
      rank.append(
        el(
          "span",
          "rank-position rank-" + Math.min(item.rank, 4),
          item.rank === 1 ? "♛ 1" : String(item.rank),
        ),
      );
      const player = el("td");
      const person = el("div", "rank-person");
      const identity = el("div", "rank-identity");
      identity.append(
        el("span", "rank-name", item.name || "Player"),
        el("small", "rank-address", item.walletLabel),
      );
      person.append(
        el("span", "rank-avatar", (item.name || "P").slice(0, 1).toUpperCase()),
        identity,
      );
      if (item.me) person.append(el("span", "you-marker", "You"));
      player.append(person);
      row.append(
        rank,
        player,
        el("td", "rank-wins", String(item.matches)),
        el("td", "rank-wins", String(item.wins)),
        el("td", "rank-wins", String(item.losses)),
        el(
          "td",
          "rank-volume",
          item.volume.toLocaleString() + " " + rankNet.currency,
        ),
        el("td", "rank-points", item.points.toLocaleString()),
      );
      rows.append(row);
    }
    state.hidden = response.players.length > 0;
    state.textContent =
      "No ranked players yet. Complete a fully funded paid match to join the leaderboard.";
  } catch (e) {
    if (sequence !== rankingRequest) return;
    renderCatalogRankings({ network: rankNet.network, error: true });
    state.textContent = "Could not load rankings. Select Refresh to try again.";
    $("myRank").textContent =
      $("myPoints").textContent =
      $("myWins").textContent =
        "—";
  } finally {
    if (sequence === rankingRequest) $("refreshLeaderboard").disabled = false;
  }
}
export function initLeaderboardUI() {
  initNavigation({
    beforeNavigate: () => { if (!$("networkMenu").hidden) closeNetworkMenu(); },
    afterNavigate: ({ page }) => {
      if (page === "leaderboard" || page === "catalog") loadLeaderboard();
    },
  });
  $("rankPlay").onclick = () => {
    routePage("play");
    selectNetworkMode(sessionState.mode === "mainnet" ? "mainnet" : "testnet");
  };
  $("rankWallet").onclick = () => openWalletModal();
  $("refreshLeaderboard").onclick = loadLeaderboard;
}
export { currentPage, routePage, loadLeaderboard };
