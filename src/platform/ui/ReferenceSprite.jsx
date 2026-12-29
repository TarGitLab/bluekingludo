// Crops only the requested design artwork using CSS. Text and controls remain
// normal accessible HTML. The source sheet was supplied by the project owner.
export default function ReferenceSprite({ x, y, w, h, width, className = "" }) {
  const renderedWidth = width || w;
  return <span aria-hidden="true" className={"reference-sprite " + className} style={{
    width: renderedWidth,
    height: renderedWidth * h / w,
    backgroundImage: 'url("/games/dashboard-art.webp")',
    backgroundSize: (1704 / w * 100) + "% " + (923 / h * 100) + "%",
    backgroundPosition: (x / (1704 - w) * 100) + "% " + (y / (923 - h) * 100) + "%",
  }} />;
}
