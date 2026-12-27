import GameArtwork from "../catalog/GameArtwork";
import HubIcon from "./HubIcon";

// Shared interior-page banner. Content, artwork and live controls stay page-owned.
export default function PageBanner({ title, titleId, eyebrow, description, descriptionId, icon, artwork, children, className = "" }) {
  return (
    <header className={"page-head platform-page-banner " + className}>
      {artwork && <GameArtwork artwork={artwork} className="platform-banner-art" />}
      <div className="platform-banner-copy">
        <div className="platform-banner-eyebrow"><HubIcon name={icon} /> {eyebrow}</div>
        <h1 id={titleId}>{title}<span>.</span></h1>
        <p id={descriptionId}>{description}</p>
      </div>
      {children && <div className="platform-banner-controls">{children}</div>}
    </header>
  );
}
