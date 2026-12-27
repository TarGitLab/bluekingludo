import HubIcon from "./HubIcon";

// An accessible, reusable card heading for games and platform features.
export default function PanelHeading({ icon, title, level = 2, subtitle, subtitleId, children }) {
  const Heading = level === 3 ? "h3" : "h2";
  return (
    <div className="card-head platform-panel-heading">
      <span className="platform-panel-icon"><HubIcon name={icon} /></span>
      <div className="platform-panel-title">
        {subtitle && <div className="kicker" id={subtitleId}>{subtitle}</div>}
        <Heading>{title}</Heading>
      </div>
      {children}
    </div>
  );
}
