"use client";
import { memo, useMemo } from "react";
import {
  colorName,
  pieceGlyphs,
  pieceNames,
  replayPiecePositions,
  squarePosition,
} from "../client/board-motion.js";

const files = "abcdefgh";
export function ChessSeat({
  color,
  name,
  clock,
  active,
  identity,
  captured = [],
}) {
  return (
    <div className={"chess-seat" + (active ? " active" : "")}>
      <span
        className={"chess-avatar " + (color === "w" ? "white" : "black")}
        aria-hidden="true"
      >
        {pieceGlyphs.k}
      </span>
      <div className="chess-seat-info">
        <strong>{name}</strong>
        <div className="chess-seat-meta">
          <small>
            {colorName(color)}
            {identity ? " · " + identity : ""}
          </small>
          {active && <span className="chess-seat-turn">To move</span>}
          {captured.length > 0 && (
            <span
              className="chess-captured"
              aria-label={captured.length + " captured pieces"}
            >
              {captured.map((p) => (
                <span key={p.id} className={p.color}>
                  {pieceGlyphs[p.type]}
                </span>
              ))}
            </span>
          )}
        </div>
      </div>
      {clock != null && (
        <b
          className={"chess-clock" + (active ? " active" : "")}
          aria-label={colorName(color) + " time remaining"}
        >
          {clock}
        </b>
      )}
    </div>
  );
}
const positionStyle = (square, flipped) => {
  const { x, y } = squarePosition(square, flipped);
  return { "--piece-x": x * 100 + "%", "--piece-y": y * 100 + "%" };
};

// Separate the accessible square buttons from the animated piece layer.
// A stable piece key means a move changes its transform instead of replacing
// a glyph at its destination; the browser can interpolate the movement smoothly.
function ChessBoard({
  chess,
  history,
  selected,
  legal,
  flipped,
  onSquare,
  locked = false,
  inactive = false,
  gate = null,
}) {
  const disabled = locked || inactive;
  const { pieces, lastCapture } = useMemo(
    () => replayPiecePositions(history),
    [history]
  );
  const ranks = flipped ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  const cols = flipped ? [...files].reverse() : [...files];
  const last = history.at(-1);
  const destinations = new Set(legal.map((m) => m.to));
  const kingInCheck = chess.isCheck()
    ? pieces.find((p) => p.type === "k" && p.color === chess.turn())?.square
    : null;
  return (
    <div
      className={
        "chess-board" + (locked ? " is-locked" : inactive ? " is-idle" : "")
      }
    >
      <div
        className="chess-square-grid"
        role="group"
        aria-label="Chess board"
        aria-disabled={disabled}
        inert={disabled || undefined}
      >
        {ranks.flatMap((rank, ri) =>
          cols.map((file, ci) => {
            const sq = file + rank,
              piece = chess.get(sq),
              dark = (files.indexOf(file) + rank) % 2 === 1;
            const can = destinations.has(sq),
              recent = last?.from === sq || last?.to === sq;
            return (
              <button
                key={sq}
                type="button"
                disabled={disabled}
                onClick={() => onSquare(sq)}
                className={
                  "chess-square " +
                  (dark ? "dark" : "light") +
                  (selected === sq ? " picked" : "") +
                  (recent ? " recent" : "") +
                  (can ? " target" : "") +
                  (can && piece ? " capture" : "") +
                  (kingInCheck === sq ? " in-check" : "")
                }
                aria-label={
                  sq +
                  (piece
                    ? " " +
                      colorName(piece.color) +
                      " " +
                      pieceNames[piece.type]
                    : " empty")
                }
                aria-pressed={selected === sq}
              >
                {ci === 0 && (
                  <small className="chess-rank" aria-hidden="true">
                    {rank}
                  </small>
                )}
                {ri === 7 && (
                  <small className="chess-file" aria-hidden="true">
                    {file}
                  </small>
                )}
              </button>
            );
          })
        )}
      </div>
      <div
        key={flipped ? "black" : "white"}
        aria-hidden="true"
        className="chess-piece-layer"
      >
        {lastCapture && (
          <span
            key={"capture-" + lastCapture.ply + "-" + lastCapture.id}
            style={positionStyle(lastCapture.square, flipped)}
            className="chess-piece-position chess-piece-ghost"
          >
            <span className={"chess-piece " + lastCapture.color}>
              {pieceGlyphs[lastCapture.type]}
            </span>
          </span>
        )}
        {pieces.map((p) => (
          <span
            key={p.id}
            style={positionStyle(p.square, flipped)}
            className={
              "chess-piece-position" +
              (p.square === selected ? " selected" : "") +
              (p.square === last?.to ? " moved" : "")
            }
          >
            <span className={"chess-piece " + p.color}>
              {pieceGlyphs[p.type]}
            </span>
          </span>
        ))}
      </div>
      {gate}
    </div>
  );
}
export default memo(ChessBoard);
