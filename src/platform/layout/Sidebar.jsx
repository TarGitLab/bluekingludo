/* eslint-disable @next/next/no-html-link-for-pages -- persistent platform router */
import { getGame, gamePath } from "../../games/registry";
import HubIcon from "../ui/HubIcon";
import ReferenceSprite from "../ui/ReferenceSprite";
import { SHOW_REFERENCE_DATA } from "../catalog/reference-data";

export default function Sidebar() {
  const ludo = getGame("ludo");
  return (
    <aside className="hub-sidebar">
      <nav aria-label="Game navigation">
        <a className="hub-side-link active" href="/" data-platform-page="catalog" aria-current="page"><span className="hub-side-icon"><HubIcon name="grid" /></span>All Games</a>
        <a className="hub-side-link" href={gamePath(ludo)} data-platform-page={ludo.page}><span className="hub-side-icon"><HubIcon name="dice" /></span>Ludo</a>
        <button className="hub-side-link" type="button" data-planned-game="chess"><span className="hub-side-icon"><HubIcon name="chess" /></span>Chess</button>
      </nav>
      <div className="hub-side-note">
        <div className="hub-side-promo">
          <ReferenceSprite x={68} y={620} w={86} h={83} width={86} className="hub-gift-large" />
          <strong>{SHOW_REFERENCE_DATA ? "Win $KING" : "Play BlueKing"}</strong>
          <p>{SHOW_REFERENCE_DATA ? "Reward concept · not live" : "Your favorite games on Base."}</p>
          <a href="/games/ludo" data-platform-page="play" className="hub-side-join">Join Now <HubIcon name="arrow" /></a>
        </div>
      </div>
    </aside>
  );
}
