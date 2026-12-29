// These are UI confirmations only. Escrow and room actions still require
// their existing server-side validation and, for transactions, wallet approval.
export function chessConfirmation(kind, context, options = {}) {
  const network = context.mode === "mainnet" ? "Base Mainnet" : context.mode === "testnet" ? "Base Sepolia" : "Free Play";
  const currency = context.mode === "testnet" ? "test USDC" : "USDC";
  const amount = context.entry + " " + currency;
  const prize = (context.entry * 2 * (1 - context.feeBps / 10000)).toFixed(2) + " " + currency;
  const paid = context.mode !== "free";
  const matchFacts = paid ? [["Network", network], ["Entry per player", amount], ["Winner prize", prize]] : [["Mode", network]];
  const base = { kind, options, context, facts: [] };
  if (kind === "enter") {
    const title = options.joinCode ? "Join this room?" : options.privateRoom ? "Create private room?" : paid ? "Find a paid match?" : "Find an online match?";
    return { ...base, title, confirmLabel: options.joinCode ? "Confirm join" : options.privateRoom ? "Create room" : "Find match",
      description: paid
        ? "Reserve a seat in a two-player match. You may be asked to connect your wallet and sign a message. No entry is transferred until you separately confirm a deposit."
        : "Start matchmaking for a free two-player Chess game.",
      facts: [...matchFacts, ...(options.joinCode ? [["Room code", options.joinCode]] : [])] };
  }
  if (kind === "deposit") return { ...base, title: "Confirm match deposit", confirmLabel: "Confirm deposit",
    description: "Your wallet will request any required token approval and the escrow deposit. Both players must deposit before play starts. Network gas fees apply.",
    facts: [["Network", network], ["Your deposit", amount], ["Winner prize", prize]] };
  if (kind === "settle") return { ...base, title: "Confirm match settlement", confirmLabel: "Confirm settlement",
    description: "Submit the verified match result to the escrow. The contract distributes the winner prize and platform fee, and points are credited after confirmation. Your wallet must approve the transaction; gas fees apply.",
    facts: [["Network", network], ["Winner prize", prize], ["Platform fee", (context.entry*2*context.feeBps/10000).toFixed(2)+" "+currency]] };
  if (kind === "refund") return { ...base, title: "Confirm entry refund", confirmLabel: "Claim refund",
    description: "Request your eligible entry refund from the escrow. Your wallet must approve the transaction; network gas fees apply.",
    facts: [["Network", network], ["Refund amount", amount]] };
  if (kind === "leave") {
    const resign = context.phase === "playing";
    return { ...base, title: resign ? "Resign this match?" : "Leave this room?", confirmLabel: resign ? "Resign match" : "Leave room", destructive: true,
      description: resign
        ? context.paidRoom ? "Resigning counts as a loss. Your opponent can win the prize after settlement." : "Resigning ends the current game as a loss. This cannot be undone."
        : "Your current seat will be released. You can join another room afterwards.",
      facts: context.roomId ? [["Room code", context.roomId]] : [] };
  }
  if (kind === "reset") return { ...base, title: "Start a new game?", confirmLabel: "Start new game", destructive: true,
    description: "Your current practice or local game and move history will be cleared." };
  throw Error("Unsupported confirmation action.");
}

export function confirmationIsCurrent(confirmation, current) {
  const old = confirmation.context;
  // A poll may advance the version without changing the action's meaning.
  // But a changed room, status, mode, entry, wallet, or outcome requires a new confirmation.
  return ["roomId", "phase", "paymentStatus", "mode", "entry", "wallet", "outcome", "kind"].every(key => old[key] === current[key]);
}
