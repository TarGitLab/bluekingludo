
import { CATEGORIES, GAMES } from "../../games/registry";
import GameCard from "./GameCard";
import GameArtwork from "./GameArtwork";
import DashboardPanels from "./DashboardPanels";
import HubIcon from "../ui/HubIcon";
import ReferenceSprite from "../ui/ReferenceSprite";
import { SHOW_REFERENCE_DATA } from "./reference-data";
import DailyCheckInCard from "../check-in/DailyCheckInCard";

const hero = {
  src: "/games/dashboard-art.webp",
  x: 798,
  y: 85,
  width: 625,
  height: 248,
  sheetWidth: 1704,
  sheetHeight: 923
};

export default function CatalogView() {
  return (
    <section id="catalogView" aria-label="Game catalogue">

      <div className="hub-hero">
        <GameArtwork artwork={hero} className="hub-hero-art" />

        <div className="hub-hero-copy">
          <p className="hub-overline">BLUEKING ON BASE</p>
          <h1>Play. Compete. Earn.</h1>
          <p>Roll the dice, make your move and climb the leaderboard!</p>
          <a href="#game-library" className="hub-hero-link">
            Explore All Games <HubIcon name="arrow" />
          </a>
        </div>

        <div className="hub-hero-stats">
          <div className="hub-hero-stat">
            <ReferenceSprite x={1449} y={140} w={40} h={40} width={40} />
            <div>
              <span>Total Players</span>
              <strong>
                {SHOW_REFERENCE_DATA ? "125K+" : "—"}{" "}
                {SHOW_REFERENCE_DATA && <small>↑ +12%</small>}
              </strong>
            </div>
          </div>

          <div className="hub-hero-stat">
            <ReferenceSprite x={1449} y={225} w={40} h={42} width={40} />
            <div>
              <span>Total Rewards</span>
              <strong>
                {SHOW_REFERENCE_DATA ? "$48K+" : "—"}{" "}
                {SHOW_REFERENCE_DATA && <small>↑ +18%</small>}
              </strong>
            </div>
          </div>

          <span className="hub-reference-label">
            {SHOW_REFERENCE_DATA
              ? "Illustrative figures · not live"
              : "Live totals unavailable"}
          </span>
        </div>
      </div>

      {/* Daily Check-In - Mobile and Tablet */}
      <DailyCheckInCard placement="mobile" />

      <div className="hub-content">
        <section
          className="hub-library"
          id="game-library"
          aria-labelledby="gamesTitle"
        >
          <div className="hub-section-head">
            <div className="hub-section-title">
              <HubIcon name="gamepad" />
              <div>
                <h2 id="gamesTitle">Our Games</h2>
                <p>Play your favorite games on Base.</p>
              </div>
            </div>

            <div
              className="hub-filters"
              role="group"
              aria-label="Filter games"
            >
              {CATEGORIES.map((category) => (
                <button
                  type="button"
                  key={category}
                  data-catalog-filter={category}
                  aria-pressed={category === "All"}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="hub-card-grid">
            {GAMES.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>

          <p id="hubFilterEmpty" hidden>
            No games in this category yet.
          </p>
        </section>

        <DashboardPanels />
      </div>
    </section>
  );
}
