import PageBanner from "../../platform/ui/PageBanner";
import HubIcon from "../../platform/ui/HubIcon";
import DashboardImage from "../../platform/ui/DashboardImage";
const rankArt = { src: "/games/artwork/leaderboard.webp" };
export default function Leaderboard() {
  return (
    <section id="leaderboardView" hidden aria-labelledby="leaderboardTitle">
      <PageBanner
        title="Leaderboard"
        titleId="leaderboardTitle"
        eyebrow="BLUEKING / RANKINGS"
        icon="trophy"
        description="Ranked paid matches only on Testnet. Every 1 tUSDC of the 5% platform fee creates 100 points."
        descriptionId="rankExplanation"
        artwork={rankArt}
        className="leaderboard-head"
      >
        <button className="btn outline" id="refreshLeaderboard">
          <HubIcon name="refresh" /> Refresh
        </button>
      </PageBanner>
      <div className="ranking-summary">
        <article className="card stat-card">
          <span className="stat-icon stat-rank">
            <HubIcon name="trophy" />
          </span>
          <div>
            <span>Your rank</span>
            <strong id="myRank">—</strong>
          </div>
        </article>
        <article className="card stat-card">
          <span className="stat-icon stat-points">
            <HubIcon name="star" />
          </span>
          <div>
            <span>Your points</span>
            <strong id="myPoints">—</strong>
          </div>
        </article>
        <article className="card stat-card">
          <span className="stat-icon stat-wins">
            <HubIcon name="check" />
          </span>
          <div>
            <span>Paid wins / losses</span>
            <strong id="myWins">—</strong>
          </div>
        </article>
      </div>
      <div className="leaderboard-grid">
        <section className="card ranking-card">
          <div className="ranking-card-header">
            <div>
              <h2>
                <HubIcon name="trophy" /> Ranked players
              </h2>
              <p id="rankScope">Testnet · All-time top 100</p>
            </div>
            <span className="rank-rule">80% win · 20% loss</span>
          </div>
          <div
            className="rank-table-wrap"
            role="region"
            aria-label="Rankings table"
            tabIndex={0}
          >
            <table className="rank-table">
              <thead>
                <tr>
                  <th scope="col">Rank</th>
                  <th scope="col">Player</th>
                  <th scope="col">Played</th>
                  <th scope="col">Wins</th>
                  <th scope="col">Losses</th>
                  <th scope="col">Entry volume</th>
                  <th scope="col">Points</th>
                </tr>
              </thead>
              <tbody id="rankRows" />
            </table>
          </div>
          <div className="rank-state" id="rankState" role="status">
            Loading rankings…
          </div>
        </section>
        <aside className="card ranking-info">
          <span className="rank-illustration" aria-hidden="true">
            <DashboardImage asset="players" w={40} h={40} width={58} />
          </span>
          <h2 id="rankTitle">Testnet rankings</h2>
          <p>
            The match points pool equals the 5% platform fee × 100 points per
            fee USDC. The winner receives 80% of the pool; losing players share
            the remaining 20%. Free and practice matches are not ranked.
          </p>
          <div
            className="rank-split"
            aria-label="Winner receives 80 percent; losing players share 20 percent"
          >
            <div className="rank-split-track" aria-hidden="true">
              <i />
              <i />
            </div>
            <div className="rank-split-labels">
              <b>80% winner</b>
              <b>20% losers</b>
            </div>
          </div>
          <p className="rank-note">
            Four-player matches split the losing share equally, with any extra
            whole points assigned by seat order.
          </p>
          <p className="rank-note">
            Your points follow your verified wallet address, even when you
            change browsers.
          </p>
          <button className="btn primary wide" id="rankPlay">
            Play Testnet match
          </button>
          <button className="btn outline wide" id="rankWallet">
            Connect wallet
          </button>
        </aside>
      </div>
    </section>
  );
}
