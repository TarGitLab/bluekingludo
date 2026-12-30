/* eslint-disable @next/next/no-html-link-for-pages -- persistent platform router */
import { getGame, gamePath } from "../../games/registry";
import HubIcon from "../ui/HubIcon";
import DailyCheckInCard from "../check-in/DailyCheckInCard";

export default function Sidebar() {
  const ludo = getGame("ludo");
  return (
    <aside className="hub-sidebar">
      <nav aria-label="Game navigation">
        <a className="hub-side-link active" href="/" data-platform-page="catalog" aria-current="page"><span className="hub-side-icon"><HubIcon name="grid" /></span>All Games</a>
        <a className="hub-side-link" href={gamePath(ludo)} data-platform-page={ludo.page}><span className="hub-side-icon"><HubIcon name="dice" /></span>Ludo</a>
        <a className="hub-side-link" href="/games/chess" data-platform-page="chess"><span className="hub-side-icon"><HubIcon name="chess" /></span>Chess</a>
      </nav>
      <DailyCheckInCard placement="desktop" />
    </aside>
  );
}
