import { liveGames } from "./registry";
import ChessView from "./chess/ChessView";
import LudoView from "./ludo/LudoView";

// Register live game UI here. Each view root must use its registry viewId
// and start hidden. Keep an active multiplayer view mounted until finished.
const gameViews = { ludo: LudoView, chess: ChessView };

export default function GameViews() {
  return liveGames().map(({ id }) => {
    const View = gameViews[id];
    if (!View) throw new Error("No registered view for game: " + id);
    return <View key={id} />;
  });
}
