import HubIcon from "../ui/HubIcon";
import DashboardImage from "../ui/DashboardImage";
import { REFERENCE_PLAYERS, SHOW_REFERENCE_DATA } from "./reference-data";
export default function DashboardPanels() {
  return (
    <aside className="hub-rail">
      <section className="hub-wallet-card">
        <DashboardImage
          asset="wallet-watermark"
          w={61}
          h={64}
          width={62}
          className="hub-wallet-watermark"
        />
        <div className="hub-panel-heading">
          <DashboardImage asset="wallet" w={48} h={43} width={45} />
          <h2>Your Wallet</h2>
        </div>
        <p id="hubWalletStatus">
          Connect your wallet to start playing on Base.
        </p>
        <button
          className="hub-action hub-wide"
          id="hubWalletButton"
          type="button"
        >
          Connect Wallet
        </button>
      </section>
      <section className="hub-panel hub-top-players">
        <div className="hub-panel-heading">
          <DashboardImage asset="top-players" w={28} h={28} width={24} />
          <h2>Top Players</h2>
          <a href="/leaderboard" data-platform-page="leaderboard">
            View All <HubIcon name="arrow" />
          </a>
        </div>
        <p className="hub-rank-scope" id="hubRankScope">
          {SHOW_REFERENCE_DATA
            ? "Sample standings · not live"
            : "Base Sepolia · Ludo & Chess rankings"}
        </p>
        <div className="hub-ranking-labels">
          <span>#</span>
          <span>Player</span>
          <span>Win Rate</span>
        </div>
        <ol className="hub-rank-list" id="hubRankRows" hidden />
        {SHOW_REFERENCE_DATA && (
          <ol className="hub-rank-list" id="hubReferenceRows">
            {REFERENCE_PLAYERS.map((p) => (
              <li key={p.rank}>
                <b>{p.rank}</b>
                <span className="hub-rank-person">
                  <DashboardImage
                    asset={`avatar-${p.rank}`}
                    w={23}
                    h={23}
                    width={22}
                    className="hub-rank-avatar"
                  />
                  <span className="hub-rank-name">{p.name}</span>
                </span>
                <strong>{p.rate}</strong>
              </li>
            ))}
          </ol>
        )}
        <p
          className="hub-rank-state"
          id="hubRankState"
          role="status"
          hidden={SHOW_REFERENCE_DATA}
        >
          Loading rankings…
        </p>
      </section>
      <section className="hub-community-card">
        <DashboardImage
          asset="community"
          w={158}
          h={59}
          width={158}
          className="hub-community-art"
        />
        <div className="hub-community-copy">
          <h2>
            Play More,
            <br />
            Earn More!
          </h2>
          <p>Join the BlueKing community on Base.</p>
        </div>
        <button
          type="button"
          className="hub-community-join"
          id="hubCommunityButton"
        >
          <HubIcon name="telegram" /> Join Telegram <HubIcon name="arrow" />
        </button>
      </section>
    </aside>
  );
}
