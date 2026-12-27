import PageBanner from "../../../platform/ui/PageBanner";
import { getGame } from "../../registry";
import Matchmaking from "./Matchmaking";
import Board from "./Board";
import MatchStatus from "./MatchStatus";
export default function PlayView() {
  return (
    <div id="playView" hidden>
      <PageBanner title="Let’s play Ludo" eyebrow="GAMES / LUDO" icon="dice"
        description="Roll the dice, race your pawns home and outplay your friends."
        artwork={getGame("ludo").artwork} className="ludo-page-banner">
        <div className="free-pill" data-mode-status="free">
          <span className="dot" /> Free Play
        </div>
      </PageBanner>
      <section className="game-layout">
        <Matchmaking />
        <Board />
        <MatchStatus />
      </section>
    </div>
  );
}
