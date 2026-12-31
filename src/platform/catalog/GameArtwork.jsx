// Each game loads its own independent artwork.
export default function GameArtwork({ artwork, className = "", name = "" }) {
  if (!artwork) {
    return (
      <div aria-hidden="true" className={"game-art connect-art " + className}>
        <div className="connect-board">
          {Array.from({ length: 28 }, (_, i) => (
            <i
              key={i}
              className={
                i % 5 === 0 ? "red-disc" : i % 4 === 0 ? "yellow-disc" : ""
              }
            />
          ))}
        </div>
      </div>
    );
  }
  const style = { backgroundImage: `url("${artwork.src}")` };
  return (
    <div
      className={"game-art " + className}
      role={name ? "img" : undefined}
      aria-label={name || undefined}
      aria-hidden={!name || undefined}
      style={style}
    />
  );
}
