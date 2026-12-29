import { getGame } from "../../games/registry.js";
import { SHOW_REFERENCE_DATA } from "./reference-data.js";
export function initCatalogUI({ openWallet, getWallet }) {
  const filters = [...document.querySelectorAll("[data-catalog-filter]")];
  const cards = [...document.querySelectorAll("[data-game-category]")];
  for (const button of filters) button.addEventListener("click", () => {
    const category = button.dataset.catalogFilter;
    for (const filter of filters) filter.setAttribute("aria-pressed", String(filter === button));
    for (const card of cards) card.hidden = category !== "All" && card.dataset.gameCategory !== category;
    document.getElementById("hubFilterEmpty").hidden = cards.some((card) => !card.hidden);
  });
  const dialog = document.getElementById("hubInfoDialog");
  const showInfo = (title, message) => {
    document.getElementById("hubInfoTitle").textContent = title;
    document.getElementById("hubInfoText").textContent = message;
    if (!dialog.open) dialog.showModal();
  };
  document.querySelectorAll("[data-planned-game]").forEach((button) => {
    button.addEventListener("click", () => {
      const game = getGame(button.dataset.plannedGame);
      if (game) showInfo(game.name + " — coming soon", "This game is in the catalogue but is not playable yet. Ludo and Chess are available now.");
    });
  });
  document.getElementById("hubInfoClose").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.getElementById("hubCommunityButton").addEventListener("click", () => showInfo("Join the community", "A verified Telegram community link has not been configured for this preview yet."));
  const walletButton = document.getElementById("hubWalletButton");
  const refreshWallet = () => {
    const wallet = getWallet();
    document.getElementById("hubWalletStatus").textContent = wallet
      ? "Connected · " + wallet.slice(0, 6) + "…" + wallet.slice(-4)
      : "Connect your wallet to start playing on Base.";
    walletButton.textContent = wallet ? "Manage Wallet" : "Connect Wallet";
  };
  walletButton.addEventListener("click", openWallet);
  document.addEventListener("blueking:wallet-change", refreshWallet);
  refreshWallet();
}

export function renderCatalogRankings({ players = [], network, loading = false, error = false }) {
  const rows = document.getElementById("hubRankRows");
  const state = document.getElementById("hubRankState");
  if (!rows || !state) return;
  const showSample = SHOW_REFERENCE_DATA && !players.length;
  const sampleRows = document.getElementById("hubReferenceRows");
  if (sampleRows) sampleRows.hidden = !showSample;
  document.getElementById("hubRankScope").textContent = showSample ? "Sample standings · not live" : network + " · Ludo & Chess rankings";
  rows.hidden = showSample;
  rows.replaceChildren();
  for (const item of players.slice(0, 5)) {
    const row = document.createElement("li");
    const number = document.createElement("b");
    number.textContent = String(item.rank);
    const player = document.createElement("span");
    player.className = "hub-rank-person";
    const avatar = document.createElement("span");
    avatar.className = "hub-rank-avatar hub-rank-initial";
    avatar.textContent = (item.name || "P").slice(0, 1).toUpperCase();
    const name = document.createElement("span");
    name.className = "hub-rank-name";
    name.textContent = item.name || "Player";
    player.append(avatar, name);
    const rate = document.createElement("strong");
    const matches = Number(item.matches);
    rate.textContent = matches > 0 ? (100 * Number(item.wins) / matches).toFixed(1) + "%" : "—";
    row.append(number, player, rate);
    rows.append(row);
  }
  state.hidden = showSample || (!loading && !error && players.length > 0);
  state.textContent = loading ? "Loading rankings…" : error ? "Rankings unavailable. Open Leaderboard to retry." : "No ranked players yet.";
}
