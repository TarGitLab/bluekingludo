import { sameWallet } from "../../../domain/payments/index.js";

const walletKey = value => typeof value === "string" && /^0x[0-9a-f]{40}$/i.test(value) ? value.toLowerCase() : null;

// An allowance, submitted transaction, reserved seat or duplicate wallet is
// never proof of funding. Require the same confirmed seats as the server.
export function chessFundingReady(room) {
  const p = room?.payment, g = room?.game;
  if (!p || g?.phase !== "playing" || p.status !== "funded") return false;
  const players = g.players || [], confirmed = (p.funded || []).map(walletKey);
  const seats = players.map(player => walletKey(player.wallet));
  return players.length === 2 && confirmed.length === 2 &&
    confirmed.every(Boolean) && seats.every(Boolean) &&
    new Set(confirmed).size === 2 && new Set(seats).size === 2 &&
    new Set(players.map(player => player.color)).size === 2 &&
    players.every((player, i) => ["w", "b"].includes(player.color) &&
      player.funded === true && confirmed.includes(seats[i]));
}

export function fundingLockState(room, now, connectedWallet, restoreBlocked = false) {
  if (restoreBlocked) return { title: "Match locked", description: "Restore your existing paid match before starting another game.", action: "restore", label: "Restore paid match", canAct: true };
  const p = room?.payment, g = room?.game;
  if (!p || !g || chessFundingReady(room) || g.phase === "finished") return null;
  const closed = g.phase === "cancelled" || ["closed", "refundable"].includes(p.status);
  if (!closed && !["waiting", "playing"].includes(g.phase)) return null;
  const funded = p.funded || [];
  const seats = ["w", "b"].map(color => {
    const player = g.players.find(x => x.color === color);
    const confirmed = !!player && player.funded === true && funded.some(w => sameWallet(w, player.wallet));
    return { color, name: player ? (room.me === color ? "You" : player.name) : "Open seat", status: confirmed ? "paid" : player ? "reserved" : "open" };
  });
  const count = seats.filter(seat => seat.status === "paid").length;
  const meFunded = funded.some(w => sameWallet(w, p.wallet));
  const currency = p.mode === "testnet" ? "test USDC" : "USDC";
  const amount = p.entry + " " + currency;
  const deadline = closed ? p.refundAvailableAt || p.joinDeadline : p.joinDeadline;
  const remaining = Number.isFinite(deadline) ? Math.max(0, Math.ceil(deadline - now / 1000)) : null;
  const timer = p.status === "refundable" ? "Closed" : remaining === null ? "Checking…" :
    remaining === 0 ? "Checking expiry…" : remaining >= 3600
      ? Math.floor(remaining / 3600) + "h " + String(Math.floor(remaining % 3600 / 60)).padStart(2, "0") + "m"
      : String(Math.floor(remaining / 60)).padStart(2, "0") + ":" + String(remaining % 60).padStart(2, "0");
  const base = { seats, count, amount, timer, urgent: remaining !== null && remaining <= 60,
    canLeave: !closed && !meFunded && p.canLeave === true, canAct: false };
  if (closed) {
    if (p.refundClaimed) return { ...base, title: "Refund confirmed", description: "Your entry was returned. You can return to the lobby.", action: "lobby", label: "Return to lobby", canAct: true };
    if (p.status === "refundable" && !meFunded) return { ...base, title: "Room expired", description: "No confirmed deposit to refund. You can return to the lobby.", action: "lobby", label: "Return to lobby", canAct: true };
    if (p.status === "refundable" && meFunded) return { ...base, title: "Refund available", description: "Claim your full " + amount + " entry from escrow.", action: "refund", label: "Refund " + amount, canAct: true };
    return { ...base, title: "Room closed", description: meFunded ? "Your deposit remains in escrow until the contract refund window opens." : "Waiting for escrow to confirm the room closure.", action: "refresh", label: "Refresh payment status", canAct: true };
  }
  if (remaining === 0) return { ...base, title: "Match locked", description: "Waiting for escrow to verify the funding deadline. No moves or new deposits are allowed.", action: "refresh", label: "Refresh payment status", canAct: true };
  if (meFunded) return { ...base, title: "Deposit confirmed", description: "Your entry is secured. The board and clocks unlock after both deposits are confirmed.", label: "Waiting for other deposit" };
  if (!connectedWallet) return { ...base, title: "Match locked", description: "Connect your wallet to confirm the entry. Both players must deposit before play starts.", action: "connect", label: "Connect wallet", canAct: true };
  if (!sameWallet(connectedWallet, p.wallet)) return { ...base, title: "Match locked", description: "Connect the wallet that reserved this seat before depositing.", action: "connect", label: "Switch to seat wallet", canAct: true };
  return { ...base, title: "Match locked", description: "Both players must confirm their escrow deposits to unlock the board.",
    action: p.canDeposit && remaining !== null ? "deposit" : "refresh", label: p.canDeposit && remaining !== null ? "Approve & deposit " + amount : "Refresh payment status", canAct: true };
}
