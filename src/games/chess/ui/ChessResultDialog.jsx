"use client";
import { useEffect, useRef } from "react";

export default function ChessResultDialog({
  view,
  visible,
  busy,
  message,
  onAction,
  onDismiss,
  onRefresh,
}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (visible && view && dialog && !dialog.open) dialog.showModal();
    else if ((!visible || !view) && dialog?.open) dialog.close();
  }, [visible, !!view]);
  return (
    <dialog
      id="chessResultDialog"
      ref={ref}
      className={"chess-result-dialog " + (view?.outcome || "")}
      aria-labelledby="chessResultTitle"
      aria-describedby="chessResultDescription"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onDismiss();
      }}
    >
      {view && (
        <div className="modal-inner chess-result-inner">
          <div className="chess-result-top">
            <span className="chess-result-mark" aria-hidden="true">
              {view.settled
                ? "✓"
                : view.outcome === "win"
                ? "♛"
                : view.outcome === "draw"
                ? "½"
                : "♟"}
            </span>
            <span className={"chess-result-state " + view.state}>
              {view.status}
            </span>
          </div>
          <h2 id="chessResultTitle">{view.title}</h2>
          <p className="chess-result-reason">{view.reason}</p>
          <dl className="chess-result-summary">
            {view.state === "refund" || view.state === "refunded" ? (
              <>
                <div>
                  <dt>Entry refund</dt>
                  <dd>{view.refund}</dd>
                </div>
                <div>
                  <dt>Platform fee</dt>
                  <dd>0 {view.currency}</dd>
                </div>
              </>
            ) : (
              <>
                <div>
                  <dt>Winner prize</dt>
                  <dd>{view.prize}</dd>
                </div>
                <div>
                  <dt>Platform fee</dt>
                  <dd>{view.fee}</dd>
                </div>
              </>
            )}
            <div>
              <dt>
                {view.settled
                  ? "Points earned"
                  : view.showPoints
                  ? "Your points (pending)"
                  : "Points awarded"}
              </dt>
              <dd>{view.showPoints ? view.points : 0}</dd>
            </div>
          </dl>
          <p id="chessResultDescription">{view.detail}</p>
          {message && (
            <p className="chess-result-message" role="status">
              {message}
            </p>
          )}
          <div className="chess-result-buttons">
            <button
              type="button"
              className="btn primary"
              disabled={busy || !view.canAct}
              onClick={() => onAction(view.action)}
            >
              {busy ? "Checking / wallet pending…" : view.label}
            </button>
            {!view.settled &&
              view.state !== "refunded" &&
              view.action !== "refresh" && (
                <button
                  type="button"
                  className="btn outline"
                  disabled={busy}
                  onClick={onRefresh}
                >
                  Refresh status
                </button>
              )}
            {!view.settled && (
              <button
                type="button"
                className="btn outline"
                disabled={busy}
                onClick={onDismiss}
              >
                View board
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
