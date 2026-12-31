export default function DashboardImage({ asset, w, h, width = w, className = "" }) {
  return <span aria-hidden="true" className={"reference-sprite " + className} style={{
    width, height: width * h / w, backgroundImage: `url("/games/artwork/${asset}.webp")`,
    backgroundSize: "100% 100%", backgroundPosition: "center",
  }} />;
}
