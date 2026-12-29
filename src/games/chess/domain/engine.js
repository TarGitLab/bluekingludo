import { Chess } from "chess.js";

export const CHESS_CLOCK_MS = 10 * 60 * 1000;
export const opposite = (color) => color === "w" ? "b" : "w";
export function replay(moves = []) {
  const chess = new Chess();
  for (const san of moves) chess.move(san);
  return chess;
}
export function newChessState(players = [], now = Date.now()) {
  return { players, moves: [], phase: players.length === 2 ? "playing" : "waiting",
    result: null, clocks: { w: CHESS_CLOCK_MS, b: CHESS_CLOCK_MS }, turnStarted: players.length === 2 ? now : null };
}
export function chessResult(chess) {
  if (chess.isCheckmate()) return { winner: opposite(chess.turn()), reason: "Checkmate" };
  if (chess.isStalemate()) return { winner: null, reason: "Stalemate" };
  if (chess.isInsufficientMaterial()) return { winner: null, reason: "Insufficient material" };
  if (chess.isThreefoldRepetition()) return { winner: null, reason: "Threefold repetition" };
  if (chess.isDrawByFiftyMoves()) return { winner: null, reason: "Fifty-move rule" };
  return null;
}
export function clockValues(state, now = Date.now()) {
  const clocks = { ...state.clocks };
  if (state.phase === "playing" && state.turnStarted !== null) {
    const turn = replay(state.moves).turn();
    clocks[turn] = Math.max(0, clocks[turn] - Math.max(0, now - state.turnStarted));
  }
  return clocks;
}
export function finish(state, result, now = Date.now()) {
  state.clocks = clockValues(state, now);
  state.phase = "finished"; state.result = result; state.winner = result.winner; state.turnStarted = null;
}
export function expireClock(state, now = Date.now()) {
  if (state.phase !== "playing") return false;
  const chess = replay(state.moves);
  if (clockValues(state, now)[chess.turn()] > 0) return false;
  const winner = opposite(chess.turn());
  // A bare king cannot deliver mate; otherwise this is a casual flag-fall rule.
  const pieces = chess.board().flat().filter(p => p?.color === winner && p.type !== "k");
  finish(state, { winner: !pieces.length || chess.isInsufficientMaterial() ? null : winner, reason: "Time expired" }, now);
  return true;
}
export function applyMove(state, color, input, now = Date.now()) {
  if (state.phase !== "playing" || expireClock(state, now)) throw Error("Match is not in play.");
  const chess = replay(state.moves);
  if (chess.turn() !== color) throw Error("It is not your turn.");
  if (!/^[a-h][1-8]$/.test(input.from || "") || !/^[a-h][1-8]$/.test(input.to || "") ||
      (input.promotion != null && !/^[qrbn]$/.test(input.promotion))) throw Error("Invalid move.");
  const move = chess.move({ from: input.from, to: input.to, promotion: input.promotion || "q" });
  state.clocks = clockValues(state, now);
  state.moves.push(move.san);
  state.turnStarted = now;
  const result = chessResult(chess) || (state.moves.length >= 600 ? { winner: null, reason: "Casual move limit" } : null);
  if (result) finish(state, result, now);
  return move;
}
const material = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
export function chooseBotMove(chess) {
  let best = null, score = -Infinity;
  for (const move of chess.moves({ verbose: true })) {
    chess.move(move);
    const v = (move.captured ? material[move.captured] : 0) +
      (move.promotion ? material[move.promotion] : 0) +
      (chess.isCheckmate() ? 100000 : chess.isCheck() ? 35 : 0) +
      (["d4","d5","e4","e5"].includes(move.to) ? 18 : 0) + Math.random() * 24;
    chess.undo();
    if (v > score) { best = move; score = v; }
  }
  return best;
}
