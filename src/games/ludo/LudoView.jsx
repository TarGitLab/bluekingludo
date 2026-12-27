// Legacy Ludo view is mounted once to preserve its DOM-based controller,
// match timers, wallet state and escrow settlement flow across navigation.
import PlayView from "./ui/PlayView";
export default function LudoView() {
  return <PlayView />;
}
