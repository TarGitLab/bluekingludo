import { gamePath } from "../../games/registry";
import GameArtwork from "./GameArtwork";
import HubIcon from "../ui/HubIcon";

export default function GameCard({ game }) {
  const live = game.status === "live";
  return (
    <article className="hub-game-card" data-game-category={game.category} data-catalog-game={game.id}>
      <div className="hub-card-media"><GameArtwork artwork={game.artwork} /></div>
      <div className="hub-card-body">
        <div className="hub-card-copy">
          <h3>{game.name}{game.id === "chess" && <span className="hub-new-chip">New</span>}</h3>
          <p>{game.description}</p>
        </div>
        <div className="hub-card-bottom">
          {live
            ? <a className="hub-action" href={gamePath(game)} data-platform-page={game.page || game.id}>Play Now <HubIcon name="arrow" /></a>
            : <button className="hub-action hub-planned-action" type="button" data-planned-game={game.id}>Coming Soon <HubIcon name="arrow" /></button>}
        </div>
      </div>
    </article>
  );
}
