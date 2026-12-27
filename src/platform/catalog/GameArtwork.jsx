// Supports normal per-game images as well as artwork from the supplied design.
// The reference art is displayed only inside precisely defined crop regions.
export default function GameArtwork({ artwork, className = "", name = "" }) {
  if (!artwork) {
    return <div aria-hidden="true" className={"game-art connect-art " + className}>
      <div className="connect-board">{Array.from({length: 28}, (_, i) => <i key={i} className={i % 5 === 0 ? "red-disc" : i % 4 === 0 ? "yellow-disc" : ""} />)}</div>
    </div>;
  }
  const sprite = Number.isFinite(artwork.x);
  const style = sprite ? {
    backgroundImage: 'url("' + artwork.src + '")',
    aspectRatio: artwork.width + " / " + artwork.height,
    backgroundSize: (artwork.sheetWidth / artwork.width * 100) + "% " + (artwork.sheetHeight / artwork.height * 100) + "%",
    backgroundPosition: (artwork.x / (artwork.sheetWidth - artwork.width) * 100) + "% " + (artwork.y / (artwork.sheetHeight - artwork.height) * 100) + "%",
  } : { backgroundImage: 'url("' + artwork.src + '")' };
  return <div className={"game-art " + className} role={name ? "img" : undefined} aria-label={name || undefined} aria-hidden={!name || undefined} style={style} />;
}
