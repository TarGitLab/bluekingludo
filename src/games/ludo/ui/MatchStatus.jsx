import PanelHeading from "../../../platform/ui/PanelHeading";
import PaymentCard from "./PaymentCard";
export default function MatchStatus() {
  return (
    <aside className="right-panel">
      <section className="card status-card">
        <PanelHeading icon="gamepad" title="Match status" subtitle="GAME ROOM" />
        <div className="status-label" id="statusLabel">
          <span className="neutral-dot" /> Not in a match
        </div>
        <div id="players" className="player-list" />
        <div className="divider" />
        <div className="dice-section">
          <div className="dice" id="dice" aria-label="Dice showing 1" />
          <div className="dice-label">
            <strong id="diceTitle">Your dice</strong>
            <span id="diceHint">Start a match to roll</span>
          </div>
        </div>
        <button className="btn primary wide" id="rollBtn" disabled>
          Roll dice
        </button>
        <div className="timer" id="timer" hidden>
          <span>Turn time</span>
          <b id="timerValue">30s</b>
        </div>
        <button className="btn subtle wide" id="quitGame" hidden>
          Leave match
        </button>
      </section>
      <PaymentCard />
      <section className="card activity-card">
        <PanelHeading icon="activity" title="Match activity" level={3} />
        <ul id="activity">
          <li>
            <span className="log-dot" />
            No moves yet.
          </li>
        </ul>
      </section>
    </aside>
  );
}
