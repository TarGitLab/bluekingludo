import {
  matchPointAllocation,
  sameWallet,
} from "../../../domain/payments/index.js";
import { drawRefundState } from "./draw-refund.js";
import { isSettledMatch } from "../../../features/payments/settlement-return.js";

export const chessSide = (color) => (color === "w" ? "White" : "Black");

// Turn ownership comes from the server's seat, never the visual orientation.
export function chessTurnPresentation({
  phase,
  turn,
  me,
  kind,
  online,
  locked,
  result,
  check,
  busy,
}) {
  if (locked)
    return {
      state: "locked",
      title: "Match locked",
      detail: "Waiting for confirmed funding.",
      canMove: false,
    };
  if (phase === "idle" || (!online && !["practice", "local"].includes(kind)))
    return {
      state: "idle",
      title: "Ready to play",
      detail: "Choose a match or start practice from Matchmaking.",
      canMove: false,
    };
  if (phase === "cancelled")
    return {
      state: "finished",
      title: "Match closed",
      detail: "This match is no longer in play.",
      canMove: false,
    };
  if (result || phase === "finished")
    return {
      state: "finished",
      title: result?.winner ? chessSide(result.winner) + " wins!" : "Draw",
      detail: result?.reason || "Match finished.",
      canMove: false,
    };
  if (phase === "waiting")
    return {
      state: "waiting",
      title: "Waiting for opponent",
      detail: "Share your room code with a friend.",
      canMove: false,
    };
  const active = phase === "playing" && ["w", "b"].includes(turn);
  const local = !online && kind === "local";
  const mine = active && (local || (online ? me === turn : turn === "w"));
  const color = chessSide(turn);
  if (!active)
    return {
      state: "waiting",
      title: "Waiting for match",
      detail: "The next move is not available yet.",
      canMove: false,
    };
  return {
    state: mine ? "mine" : "opponent",
    canMove: mine && !busy,
    title: local
      ? color + " to move"
      : mine
      ? "Your turn — " + color
      : online
      ? "Opponent’s turn — " + color
      : "Computer’s turn — Black",
    detail: check
      ? mine
        ? "Your king is in check. Make a legal move."
        : color + " is in check."
      : busy && mine
      ? "Submitting move…"
      : mine
      ? "Select a piece to see its legal moves."
      : "Wait for the next move.",
  };
}

// Result presentation is driven by server phase and escrow status. Points are
// pending until confirmed; a draw or expired room must never offer settlement.
export function chessMatchResult(room, now, wallet) {
  const g = room?.game,
    p = room?.payment,
    result = g?.result;
  if (
    !p ||
    g?.phase !== "finished" ||
    !result ||
    !["w", "b", null].includes(result.winner)
  )
    return null;
  const draw = result.winner === null,
    won = !draw && result.winner === room.me;
  const settled = isSettledMatch(room, g),
    refund = drawRefundState(result, g.phase, p, now);
  const currency = p.mode === "testnet" ? "test USDC" : "USDC";
  const allocation = matchPointAllocation(p.entry, 2),
    points = draw ? 0 : won ? allocation.winner : allocation.low;
  const funds = p.funded?.some((w) => sameWallet(w, p.wallet)) || false;
  const correctWallet = sameWallet(wallet, p.wallet);
  const waitingRefund =
    p.status === "refundable" || p.status === "closed" || draw;
  const claimed = !!p.refundClaimed;
  const base = {
    key:
      room.id +
      ":" +
      (result.winner || "draw") +
      ":" +
      p.status +
      ":" +
      (claimed ? "claimed" : "pending"),
    outcome: draw ? "draw" : won ? "win" : "loss",
    title: draw ? "Match drawn" : won ? "You won!" : "You lost",
    reason: result.reason,
    currency,
    prize: (p.entry * 2 * 0.95).toFixed(2) + " " + currency,
    fee: (p.entry * 2 * 0.05).toFixed(2) + " " + currency,
    refund: p.entry + " " + currency,
    points,
    showPoints: !waitingRefund,
    settled,
  };
  if (settled)
    return {
      ...base,
      state: "settled",
      status: "Settlement confirmed",
      detail:
        "Prize and platform fee confirmed. Returning to the lobby automatically.",
      action: "lobby",
      label: "Return to lobby",
      canAct: true,
    };
  if (claimed || (p.status === "refundable" && !funds))
    return {
      ...base,
      state: "refunded",
      status: claimed ? "Refund confirmed" : "Room expired",
      detail: claimed
        ? "Your entry has been returned. No points awarded."
        : "No refundable entry for your seat.",
      action: "lobby",
      label: "Return to lobby",
      canAct: true,
    };
  if (waitingRefund) {
    if (p.status === "refundable" && funds)
      return {
        ...base,
        state: "refund",
        status: "Entry refund available",
        detail: "Claim your full entry from escrow. No platform fee or points.",
        action: correctWallet ? "refund" : "connect",
        label: correctWallet
          ? "Refund " + base.refund
          : wallet
          ? "Switch to seat wallet"
          : "Connect wallet to refund",
        canAct: true,
      };
    return {
      ...base,
      state: "refund",
      status: draw ? "Draw — refund pending" : "Refund pending",
      detail:
        "Refunds unlock only when the existing escrow confirms eligibility. No platform fee or points have been awarded." +
        (refund?.remaining > 0 ? " " + refund.label + "." : ""),
      action: "refresh",
      label: "Refresh refund status",
      canAct: true,
    };
  }
  if (
    !draw &&
    p.status === "awaiting_settlement" &&
    p.canSettle &&
    p.resultSignature
  )
    return {
      ...base,
      state: "pending",
      status: "Match Settlement",
      detail:
        "Either player can confirm settlement. The winner prize, platform fee and points are distributed after on-chain confirmation.",
      action: correctWallet ? "settle" : "connect",
      label: correctWallet
        ? "Match Settlement"
        : wallet
        ? "Switch to seat wallet"
        : "Connect wallet to settle",
      canAct: true,
    };
  return {
    ...base,
    state: "pending",
    status: "Verifying match result",
    detail: "Waiting for the server to authorize settlement.",
    action: "refresh",
    label: "Refresh settlement status",
    canAct: true,
  };
}
