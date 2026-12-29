"use client";

// Reuse Ludo's funding-gate styling but keep Chess IDs and React actions separate.
export default function ChessFundingGate({ state, busy, onAction, onLeave, onRefresh }) {
  if (!state) return null;
  return <div className="funding-gate chess-funding-gate" aria-labelledby="chessGateTitle">
    <section className="gate-panel chess-gate-panel">
      <div className="gate-top">
        <span className="gate-lock" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1"/></svg></span>
        {state.timer&&<span className={"gate-timer"+(state.urgent?" urgent":"")} aria-label="Funding or refund deadline">{state.timer}</span>}
      </div>
      <h3 id="chessGateTitle">{state.title}</h3>
      <p>{state.description}</p>
      {state.seats&&<>
        <div className="gate-progress-head"><b>{state.count} / 2 paid</b><span>{state.amount} each</span></div>
        <div className="gate-progress" aria-hidden="true">{[0,1].map(i=><i key={i} className={i<state.count?"filled":""}/>)}</div>
        <div className="gate-seats" aria-label="Player funding status">
          {state.seats.map(seat=><div key={seat.color} className={"gate-seat "+seat.status} title={seat.name}>
            <span className="gate-seat-icon" aria-hidden="true">{seat.status==="paid"?"✓":seat.status==="reserved"?"…":"–"}</span>
            <span className="gate-seat-label"><strong>{seat.color==="w"?"White":"Black"} · {seat.name}</strong><small>{seat.status==="paid"?"Confirmed":seat.status==="reserved"?"Pending":"Open"}</small></span>
          </div>)}
        </div>
      </>}
      <button type="button" className="btn primary wide" disabled={busy||!state.canAct} onClick={()=>onAction(state.action)}>{busy?"Checking / wallet pending…":state.label}</button>
      {state.canLeave&&<button type="button" className="gate-leave" disabled={busy} onClick={onLeave}>Leave without deposit</button>}
      {state.seats&&state.action!=="refresh"&&state.action!=="lobby"&&<button type="button" className="gate-refresh" disabled={busy} onClick={onRefresh}>Refresh payment status</button>}
    </section>
  </div>;
}
